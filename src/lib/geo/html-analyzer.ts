import * as cheerio from 'cheerio';
import type { HeadingNode, HtmlAnalysis, SchemaNodeSummary } from './types';

const QUESTION_PREFIX_RE = /^(what|how|why|when|where|who|which|can|does|do|is|are|should|will)\b/i;
const STAT_SIGNAL_RE = /\b\d+(?:\.\d+)?%|\$\d[\d,.]*(?:[kmbKMB])?|\b\d+(?:,\d{3})+\b|\b\d+x\b/g;

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function collectJsonLdNodes(parsed: unknown, acc: SchemaNodeSummary[]): void {
  if (!parsed || typeof parsed !== 'object') return;
  if (Array.isArray(parsed)) {
    for (const item of parsed) {
      collectJsonLdNodes(item, acc);
    }
    return;
  }

  const obj = parsed as Record<string, unknown>;
  if (Array.isArray(obj['@graph'])) {
    for (const node of obj['@graph']) {
      collectJsonLdNodes(node, acc);
    }
  }

  const rawType = obj['@type'];
  if (rawType) {
    const types = Array.isArray(rawType) ? rawType.map(String) : [String(rawType)];
    const keys = Object.keys(obj).filter((k) => !k.startsWith('@'));
    for (const t of types) {
      acc.push({
        type: t,
        properties: keys.slice(0, 20),
        hasSameAs: Boolean(obj.sameAs),
        hasAuthor: Boolean(obj.author || obj.creator || obj.publisher),
        hasDateModified: Boolean(obj.dateModified || obj.datePublished),
      });
    }
  }
}

export function analyzeHtmlDocument(params: {
  html: string;
  finalUrl: string;
  xRobotsTag: string;
}): HtmlAnalysis {
  const $ = cheerio.load(params.html);
  const htmlBytes = Buffer.byteLength(params.html, 'utf8');

  const title = normalizeWhitespace($('title').first().text());
  const metaDescription = normalizeWhitespace($('meta[name="description"]').attr('content') ?? '');
  const canonicalUrl = normalizeWhitespace($('link[rel="canonical"]').attr('href') ?? '');
  const lang = normalizeWhitespace($('html').attr('lang') ?? '');
  const metaRobots = normalizeWhitespace(
    $('meta[name="robots"]').attr('content') ??
      $('meta[name="googlebot"]').attr('content') ??
      ''
  );
  const ogTitle = normalizeWhitespace($('meta[property="og:title"]').attr('content') ?? '');
  const ogDescription = normalizeWhitespace($('meta[property="og:description"]').attr('content') ?? '');
  const ogImage = normalizeWhitespace($('meta[property="og:image"]').attr('content') ?? '');
  const twitterCard = normalizeWhitespace($('meta[name="twitter:card"]').attr('content') ?? '');

  // Extract JSON-LD before stripping scripts
  const schemaNodes: SchemaNodeSummary[] = [];
  let jsonLdCount = 0;
  let jsonLdParseErrors = 0;

  $('script[type="application/ld+json"]').each((_idx, el) => {
    jsonLdCount += 1;
    const raw = $(el).text().trim();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      collectJsonLdNodes(parsed, schemaNodes);
    } catch {
      jsonLdParseErrors += 1;
    }
  });

  const schemaTypes = Array.from(new Set(schemaNodes.map((n) => n.type)));

  // Landmarks
  const semanticLandmarks = {
    main: $('main').length > 0 || $('[role="main"]').length > 0,
    article: $('article').length > 0,
    nav: $('nav').length > 0,
    header: $('header').length > 0,
    footer: $('footer').length > 0,
  };

  // Author & Date signals in HTML meta/elements
  const hasMetaAuthor = Boolean(
    $('meta[name="author"]').attr('content') ||
      $('meta[property="article:author"]').attr('content') ||
      $('[rel="author"]').length > 0
  );
  const hasMetaDate = Boolean(
    $('meta[property="article:modified_time"]').attr('content') ||
      $('meta[property="article:published_time"]').attr('content') ||
      $('time[datetime]').length > 0
  );

  // Links analysis
  const baseOrigin = (() => {
    try {
      return new URL(params.finalUrl).origin;
    } catch {
      return '';
    }
  })();

  let externalLinksCount = 0;
  let hasAboutOrContactLink = false;
  let hasPricingOrDocsLink = false;
  const internalLinkMap = new Map<string, string>();

  $('a[href]').each((_idx, el) => {
    const rawHref = ($(el).attr('href') ?? '').trim();
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) {
      return;
    }
    const anchorText = normalizeWhitespace($(el).text()).slice(0, 90);
    let resolved: URL;
    try {
      resolved = new URL(rawHref, params.finalUrl);
    } catch {
      return;
    }
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return;

    const combined = `${resolved.pathname.toLowerCase()} ${anchorText.toLowerCase()}`;
    if (/\b(about|contact|company|team|trust|security)\b/.test(combined)) {
      hasAboutOrContactLink = true;
    }
    if (/\b(pricing|docs|documentation|api|guides|faq|features|blog)\b/.test(combined)) {
      hasPricingOrDocsLink = true;
    }

    if (baseOrigin && resolved.origin === baseOrigin) {
      const cleanUrl = `${resolved.origin}${resolved.pathname}`;
      if (anchorText.length >= 2 && resolved.pathname !== '/' && !internalLinkMap.has(cleanUrl)) {
        internalLinkMap.set(cleanUrl, anchorText);
      }
    } else {
      externalLinksCount += 1;
    }
  });

  const internalLinks = Array.from(internalLinkMap.entries())
    .slice(0, 24)
    .map(([href, text]) => ({ text, href }));

  // Headings
  const headings: HeadingNode[] = [];
  let h1Count = 0;
  let h2Count = 0;
  let h3Count = 0;
  let questionHeadingsCount = 0;

  $('h1, h2, h3').each((_idx, el) => {
    const tag = (el.tagName ?? '').toLowerCase();
    const level = tag === 'h1' ? 1 : tag === 'h2' ? 2 : 3;
    const text = normalizeWhitespace($(el).text()).slice(0, 140);
    if (!text) return;
    if (level === 1) h1Count += 1;
    if (level === 2) h2Count += 1;
    if (level === 3) h3Count += 1;
    const isQuestion = text.endsWith('?') || QUESTION_PREFIX_RE.test(text);
    if (isQuestion) questionHeadingsCount += 1;
    if (headings.length < 30) {
      headings.push({ level, text, isQuestion });
    }
  });

  // Tables & Lists
  const tableCount = $('table').length;
  const listCount = $('ul, ol').filter((_idx, el) => $(el).find('li').length >= 2).length;

  // Clone body and strip non-visible elements for accurate text extraction
  const $clean = cheerio.load(params.html);
  $clean('script, style, noscript, svg, iframe, template').remove();

  const bodyText = normalizeWhitespace($clean('body').text());
  const words = bodyText ? bodyText.split(/\s+/).filter((w) => w.length > 0) : [];
  const wordCount = words.length;
  const textBytes = Buffer.byteLength(bodyText, 'utf8');
  const textToHtmlRatio = htmlBytes > 0 ? Number(((textBytes / htmlBytes) * 100).toFixed(1)) : 0;

  // Detect Client-Side Rendered (CSR) empty shell traps
  const scriptCount = $('script').length;
  const hasSpaMount =
    $('#root').length > 0 ||
    $('#app').length > 0 ||
    $('#__next').length > 0 ||
    $('[data-reactroot]').length > 0;
  const looksLikeCsrShell = wordCount < 65 && (scriptCount >= 3 || (hasSpaMount && htmlBytes > 4000));

  // Extract concise answer blocks (paragraphs of 22-95 words) & real excerpts
  let conciseAnswerBlocks = 0;
  const extractableExcerpts: string[] = [];

  $clean('p, blockquote, li').each((_idx, el) => {
    const text = normalizeWhitespace($clean(el).text());
    const wCount = text ? text.split(/\s+/).length : 0;
    const tag = (el.tagName ?? '').toLowerCase();
    if (tag === 'p' && wCount >= 22 && wCount <= 95 && /[.!?]$/.test(text)) {
      conciseAnswerBlocks += 1;
    }
    if (tag === 'p' && wCount >= 18 && wCount <= 95 && extractableExcerpts.length < 5) {
      if (!extractableExcerpts.includes(text)) {
        extractableExcerpts.push(text);
      }
    }
  });

  const statMatches = bodyText.match(STAT_SIGNAL_RE) ?? [];
  const statMentionsCount = statMatches.length;

  return {
    title,
    metaDescription,
    canonicalUrl,
    lang,
    metaRobots,
    xRobotsTag: params.xRobotsTag,
    ogTitle,
    ogDescription,
    ogImage,
    twitterCard,
    h1Count,
    h2Count,
    h3Count,
    headings,
    questionHeadingsCount,
    wordCount,
    htmlBytes,
    textToHtmlRatio,
    looksLikeCsrShell,
    conciseAnswerBlocks,
    tableCount,
    listCount,
    statMentionsCount,
    semanticLandmarks,
    jsonLdCount,
    jsonLdParseErrors,
    schemaTypes,
    schemaNodes,
    hasAuthorSignal: hasMetaAuthor || schemaNodes.some((n) => n.hasAuthor),
    hasDateSignal: hasMetaDate || schemaNodes.some((n) => n.hasDateModified),
    hasAboutOrContactLink,
    hasPricingOrDocsLink,
    externalLinksCount,
    internalLinks,
    extractableExcerpts,
  };
}
