import crypto from 'node:crypto';
import { validateAndResolveTarget } from '@/lib/security/ssrf';
import { analyzeHtmlDocument } from './html-analyzer';
import { analyzeLlmsTxt } from './llms-parser';
import { analyzeRobotsTxt } from './robots-parser';
import { computeGeoScore } from './scorer';
import { buildFixKit } from './generators';
import type { AuditReport, SitemapAnalysis } from './types';

const CRAWLER_UA =
  'Mozilla/5.0 (compatible; CiteScope-GEO/1.0; +https://citescope.io) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface SafeFetchResult {
  ok: boolean;
  status: number | null;
  finalUrl: string;
  contentType: string;
  xRobotsTag: string;
  body: string;
  ttfbMs: number;
  error?: string;
}

async function readStreamWithLimit(
  response: Response,
  maxBytes: number
): Promise<string> {
  if (!response.body) {
    return '';
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      const allowedSlice = value.subarray(0, Math.max(0, maxBytes - (total - value.byteLength)));
      if (allowedSlice.byteLength > 0) chunks.push(allowedSlice);
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }

  return Buffer.concat(chunks).toString('utf8');
}

async function safeFetchResource(
  url: string,
  options: { timeoutMs: number; maxBytes: number; accept?: string }
): Promise<SafeFetchResult> {
  const start = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': CRAWLER_UA,
        Accept: options.accept ?? 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
      },
    });
    const ttfbMs = Math.max(1, Math.round(performance.now() - start));
    const finalUrl = response.url || url;

    // Validate final redirected URL against SSRF rules
    try {
      await validateAndResolveTarget(finalUrl);
    } catch {
      return {
        ok: false,
        status: null,
        finalUrl,
        contentType: '',
        xRobotsTag: '',
        body: '',
        ttfbMs,
        error: 'Redirect targeted a private or blocked network address.',
      };
    }

    const contentType = response.headers.get('content-type') ?? '';
    const xRobotsTag = response.headers.get('x-robots-tag') ?? '';
    const body = await readStreamWithLimit(response, options.maxBytes);

    return {
      ok: response.ok,
      status: response.status,
      finalUrl,
      contentType,
      xRobotsTag,
      body,
      ttfbMs,
    };
  } catch (err) {
    const ttfbMs = Math.max(1, Math.round(performance.now() - start));
    const message =
      err instanceof Error
        ? err.name === 'AbortError'
          ? `Request timed out after ${options.timeoutMs} ms`
          : err.message
        : 'Network request failed';
    return {
      ok: false,
      status: null,
      finalUrl: url,
      contentType: '',
      xRobotsTag: '',
      body: '',
      ttfbMs,
      error: message,
    };
  } finally {
    clearTimeout(timer);
  }
}

function parseSitemapXml(url: string, res: SafeFetchResult): SitemapAnalysis {
  const isOk = res.status !== null && res.status >= 200 && res.status < 300;
  const body = res.body.trim();
  const isXml =
    isOk &&
    (body.includes('<urlset') ||
      body.includes('<sitemapindex') ||
      body.includes('<loc>'));

  if (!isXml) {
    return {
      found: false,
      statusCode: res.status,
      url,
      isSitemapIndex: false,
      urlCount: 0,
      hasLastMod: false,
      sampleUrls: [],
    };
  }

  const isSitemapIndex = body.includes('<sitemapindex');
  const locMatches = Array.from(body.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)).map((m) =>
    m[1]?.trim() ?? ''
  );
  const validLocs = locMatches.filter((u) => u.startsWith('http://') || u.startsWith('https://'));
  const hasLastMod = /<lastmod>\s*[^<]+\s*<\/lastmod>/i.test(body);

  return {
    found: true,
    statusCode: res.status,
    url,
    isSitemapIndex,
    urlCount: validLocs.length,
    hasLastMod,
    sampleUrls: validLocs.slice(0, 12),
  };
}

export async function runLiveGeoAudit(rawInputUrl: string): Promise<AuditReport> {
  const auditStart = performance.now();
  const validated = await validateAndResolveTarget(rawInputUrl);
  const crawlWarnings: string[] = [];

  // 1. Fetch primary page first so we follow redirects to canonical origin
  const pageRes = await safeFetchResource(validated.normalizedUrl, {
    timeoutMs: 11000,
    maxBytes: 2 * 1024 * 1024,
    accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  });

  if (pageRes.status === null) {
    throw new Error(
      `Unable to fetch "${validated.normalizedUrl}": ${pageRes.error ?? 'Connection failed'}.`
    );
  }

  if (pageRes.status >= 400) {
    crawlWarnings.push(
      `Target returned HTTP ${pageRes.status}. Some sites enforce WAF/bot challenges; metrics below reflect the actual response received.`
    );
  }

  const finalParsed = new URL(pageRes.finalUrl);
  const origin = finalParsed.origin;
  const hostname = finalParsed.hostname.toLowerCase();
  const targetPath = finalParsed.pathname || '/';

  // 2. Parallel probe for /robots.txt, /llms.txt, /llms-full.txt, and default /sitemap.xml
  const robotsUrl = `${origin}/robots.txt`;
  const llmsUrl = `${origin}/llms.txt`;
  const llmsFullUrl = `${origin}/llms-full.txt`;
  const defaultSitemapUrl = `${origin}/sitemap.xml`;

  const [robotsRes, llmsRes, llmsFullRes, defaultSitemapRes] = await Promise.all([
    safeFetchResource(robotsUrl, { timeoutMs: 6500, maxBytes: 256 * 1024, accept: 'text/plain,*/*' }),
    safeFetchResource(llmsUrl, { timeoutMs: 6500, maxBytes: 512 * 1024, accept: 'text/markdown,text/plain,*/*' }),
    safeFetchResource(llmsFullUrl, { timeoutMs: 6500, maxBytes: 512 * 1024, accept: 'text/markdown,text/plain,*/*' }),
    safeFetchResource(defaultSitemapUrl, { timeoutMs: 6500, maxBytes: 512 * 1024, accept: 'application/xml,text/xml,*/*' }),
  ]);

  const robotsFound =
    robotsRes.status !== null &&
    robotsRes.status >= 200 &&
    robotsRes.status < 300 &&
    !robotsRes.contentType.toLowerCase().includes('text/html');

  const robots = analyzeRobotsTxt({
    found: robotsFound,
    statusCode: robotsRes.status,
    rawUrl: robotsUrl,
    rawText: robotsRes.body,
    targetPath,
  });

  const llms = analyzeLlmsTxt({
    url: llmsUrl,
    statusCode: llmsRes.status,
    contentType: llmsRes.contentType,
    body: llmsRes.body,
    fullTxtStatusCode: llmsFullRes.status,
    fullTxtContentType: llmsFullRes.contentType,
    fullTxtBody: llmsFullRes.body,
  });

  // Check default sitemap; if missing and robots.txt declared a custom Sitemap URL, probe it safely!
  let sitemap = parseSitemapXml(defaultSitemapUrl, defaultSitemapRes);
  if (!sitemap.found && robots.sitemapUrls.length > 0) {
    const customSitemapUrl = robots.sitemapUrls[0];
    try {
      await validateAndResolveTarget(customSitemapUrl);
      const customRes = await safeFetchResource(customSitemapUrl, {
        timeoutMs: 6000,
        maxBytes: 512 * 1024,
        accept: 'application/xml,text/xml,*/*',
      });
      sitemap = parseSitemapXml(customSitemapUrl, customRes);
    } catch {
      crawlWarnings.push(`Skipped custom sitemap "${customSitemapUrl}" due to validation rules.`);
    }
  }

  const html = analyzeHtmlDocument({
    html: pageRes.body,
    finalUrl: pageRes.finalUrl,
    xRobotsTag: pageRes.xRobotsTag,
  });

  const scored = computeGeoScore({
    finalUrl: pageRes.finalUrl,
    protocol: finalParsed.protocol,
    httpStatus: pageRes.status,
    ttfbMs: pageRes.ttfbMs,
    robots,
    llms,
    sitemap,
    html,
  });

  const auditId = crypto.randomBytes(6).toString('hex');
  const fixKit = buildFixKit({
    auditId,
    origin,
    finalUrl: pageRes.finalUrl,
    hostname,
    html,
    robots,
    sitemap,
  });

  const totalAuditMs = Math.max(1, Math.round(performance.now() - auditStart));

  return {
    id: auditId,
    createdAt: new Date().toISOString(),
    inputUrl: rawInputUrl,
    finalUrl: pageRes.finalUrl,
    hostname,
    protocol: finalParsed.protocol,
    httpStatus: pageRes.status,
    ttfbMs: pageRes.ttfbMs,
    totalAuditMs,
    overallScore: scored.overallScore,
    grade: scored.grade,
    readinessTier: scored.readinessTier,
    pillars: scored.pillars,
    checks: scored.checks,
    robots,
    llms,
    sitemap,
    html,
    fixKit,
    crawlWarnings,
  };
}
