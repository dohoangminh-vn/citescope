import type { LlmsTxtAnalysis } from './types';

function looksLikeHtmlDocument(text: string, contentType: string): boolean {
  const ct = contentType.toLowerCase();
  if (ct.includes('text/html') || ct.includes('application/xhtml')) {
    return true;
  }
  const head = text.trimStart().slice(0, 300).toLowerCase();
  return (
    head.startsWith('<!doctype html') ||
    head.startsWith('<html') ||
    head.includes('<head>') ||
    head.includes('<body')
  );
}

export function analyzeLlmsTxt(params: {
  url: string;
  statusCode: number | null;
  contentType: string;
  body: string;
  fullTxtStatusCode: number | null;
  fullTxtContentType: string;
  fullTxtBody: string;
}): LlmsTxtAnalysis {
  const isHttpOk = params.statusCode !== null && params.statusCode >= 200 && params.statusCode < 300;
  const trimmed = params.body.trim();
  const isSoft404Html = isHttpOk && looksLikeHtmlDocument(trimmed, params.contentType);
  const found = isHttpOk && !isSoft404Html && trimmed.length > 0;

  const fullOk =
    params.fullTxtStatusCode !== null &&
    params.fullTxtStatusCode >= 200 &&
    params.fullTxtStatusCode < 300 &&
    params.fullTxtBody.trim().length > 0 &&
    !looksLikeHtmlDocument(params.fullTxtBody, params.fullTxtContentType);

  if (!found) {
    return {
      found: false,
      validFormat: false,
      isSoft404Html,
      statusCode: params.statusCode,
      url: params.url,
      hasH1Title: false,
      hasSummaryBlockquote: false,
      sectionCount: 0,
      linkCount: 0,
      estimatedTokens: 0,
      preview: '',
      fullTxtFound: fullOk,
      fullTxtStatusCode: params.fullTxtStatusCode,
    };
  }

  const lines = trimmed.split(/\r?\n/);
  const hasH1Title = lines.some((l) => /^#\s+\S+/.test(l.trim()));
  const hasSummaryBlockquote = lines.some((l) => /^>\s+\S+/.test(l.trim()));
  const sectionCount = lines.filter((l) => /^##\s+\S+/.test(l.trim())).length;
  const markdownLinks = trimmed.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g) ?? [];
  const relativeLinks = trimmed.match(/\[[^\]]+\]\(\/[^)]+\)/g) ?? [];
  const linkCount = markdownLinks.length + relativeLinks.length;
  const estimatedTokens = Math.ceil(trimmed.length / 4);
  const validFormat = hasH1Title && (linkCount > 0 || hasSummaryBlockquote || sectionCount > 0);

  return {
    found: true,
    validFormat,
    isSoft404Html: false,
    statusCode: params.statusCode,
    url: params.url,
    hasH1Title,
    hasSummaryBlockquote,
    sectionCount,
    linkCount,
    estimatedTokens,
    preview: trimmed.slice(0, 1200),
    fullTxtFound: fullOk,
    fullTxtStatusCode: params.fullTxtStatusCode,
  };
}
