import type {
  CheckStatus,
  DiagnosticCheck,
  HtmlAnalysis,
  LlmsTxtAnalysis,
  PillarId,
  PillarScore,
  RobotsAnalysis,
  SitemapAnalysis,
} from './types';

interface PillarDefinition {
  id: PillarId;
  label: string;
  shortLabel: string;
  weight: number;
}

export const PILLAR_DEFINITIONS: PillarDefinition[] = [
  { id: 'crawler_access', label: 'AI Crawler Access', shortLabel: 'Crawlers', weight: 20 },
  { id: 'llm_discovery', label: 'LLM Discovery (llms.txt)', shortLabel: 'llms.txt', weight: 15 },
  { id: 'structured_data', label: 'Entity & Schema Graph', shortLabel: 'Schema', weight: 20 },
  { id: 'content_citability', label: 'Answer-First Citability', shortLabel: 'Citability', weight: 20 },
  { id: 'technical_retrieval', label: 'Retrieval & Performance', shortLabel: 'Retrieval', weight: 15 },
  { id: 'trust_attribution', label: 'Trust & Attribution', shortLabel: 'Trust', weight: 10 },
];

export function scoreToGrade(score: number): string {
  if (score >= 95) return 'A+';
  if (score >= 90) return 'A';
  if (score >= 85) return 'A-';
  if (score >= 80) return 'B+';
  if (score >= 74) return 'B';
  if (score >= 68) return 'B-';
  if (score >= 62) return 'C+';
  if (score >= 55) return 'C';
  if (score >= 45) return 'D';
  return 'F';
}

export function scoreToTier(
  score: number
): 'AI Leader' | 'Citation Ready' | 'Partially Visible' | 'AI Invisible' {
  if (score >= 85) return 'AI Leader';
  if (score >= 70) return 'Citation Ready';
  if (score >= 50) return 'Partially Visible';
  return 'AI Invisible';
}

function deriveStatus(score: number, maxScore: number): CheckStatus {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.8) return 'pass';
  if (ratio >= 0.45) return 'warn';
  return 'fail';
}

export function computeGeoScore(params: {
  finalUrl: string;
  protocol: string;
  httpStatus: number;
  ttfbMs: number;
  robots: RobotsAnalysis;
  llms: LlmsTxtAnalysis;
  sitemap: SitemapAnalysis;
  html: HtmlAnalysis;
}): {
  overallScore: number;
  grade: string;
  readinessTier: 'AI Leader' | 'Citation Ready' | 'Partially Visible' | 'AI Invisible';
  pillars: PillarScore[];
  checks: DiagnosticCheck[];
} {
  const { robots, llms, sitemap, html, ttfbMs, protocol, httpStatus } = params;
  const checks: DiagnosticCheck[] = [];

  // =========================================================================
  // PILLAR 1: AI CRAWLER ACCESS (20 pts)
  // =========================================================================
  const searchAllowedRatio =
    robots.searchBotsTotal > 0 ? robots.searchBotsAllowed / robots.searchBotsTotal : 1;
  const searchBotPts = Math.round(searchAllowedRatio * 10);
  const blockedSearchBots = robots.bots
    .filter((b) => (b.category === 'search' || b.category === 'assistant') && !b.allowed)
    .map((b) => b.botName);

  checks.push({
    id: 'ai-search-bots-allowed',
    pillar: 'crawler_access',
    title: 'AI Search & Citation Crawlers Permitted',
    status: deriveStatus(searchBotPts, 10),
    score: searchBotPts,
    maxScore: 10,
    impact: 'critical',
    effort: '5 min',
    summary:
      blockedSearchBots.length === 0
        ? `All ${robots.searchBotsTotal} AI search & live citation crawlers are permitted.`
        : `${blockedSearchBots.length} AI search crawler(s) blocked in robots.txt.`,
    evidence:
      blockedSearchBots.length === 0
        ? `${robots.searchBotsAllowed}/${robots.searchBotsTotal} permitted (OAI-SearchBot, PerplexityBot, Claude-SearchBot, Googlebot, Applebot, ChatGPT-User).`
        : `Blocked: ${blockedSearchBots.join(', ')}`,
    recommendation:
      blockedSearchBots.length === 0
        ? 'Maintain explicit Allow rules for AI search crawlers so live citation engines stay fresh.'
        : `Unblock ${blockedSearchBots.join(', ')} in robots.txt. Blocking search bots removes your site from real-time ChatGPT, Perplexity, and Claude answers.`,
    codeSnippet:
      blockedSearchBots.length > 0
        ? blockedSearchBots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')
        : undefined,
    potentialGain: 10 - searchBotPts,
  });

  const robotsDirectiveFlags = `${html.metaRobots} ${html.xRobotsTag}`.toLowerCase();
  const hasNoIndexOrNoAi =
    robotsDirectiveFlags.includes('noindex') ||
    robotsDirectiveFlags.includes('noai') ||
    robotsDirectiveFlags.includes('noimageai');
  const indexDirectivesPts = hasNoIndexOrNoAi ? 0 : 4;

  checks.push({
    id: 'no-restrictive-meta-headers',
    pillar: 'crawler_access',
    title: 'No Blocking X-Robots-Tag or Meta Directives',
    status: deriveStatus(indexDirectivesPts, 4),
    score: indexDirectivesPts,
    maxScore: 4,
    impact: 'critical',
    effort: '5 min',
    summary: hasNoIndexOrNoAi
      ? 'Restrictive noindex or noai directive detected on target page.'
      : 'Page headers and meta robots allow AI indexing and snippet extraction.',
    evidence: `meta robots="${html.metaRobots || 'none'}", X-Robots-Tag="${html.xRobotsTag || 'none'}"`,
    recommendation: hasNoIndexOrNoAi
      ? 'Remove noindex/noai from public marketing, pricing, and documentation pages you want AI search engines to cite.'
      : 'Clean directive setup; keep max-snippet:-1 enabled for full AI answer extraction.',
    potentialGain: 4 - indexDirectivesPts,
  });

  const robotsFilePts = robots.found ? 3 : 1;
  checks.push({
    id: 'robots-txt-explicit',
    pillar: 'crawler_access',
    title: 'Explicit robots.txt Policy Present',
    status: deriveStatus(robotsFilePts, 3),
    score: robotsFilePts,
    maxScore: 3,
    impact: 'medium',
    effort: '5 min',
    summary: robots.found
      ? `robots.txt found (${robots.byteLength} bytes, ${robots.sitemapUrls.length} Sitemap reference(s)).`
      : 'No robots.txt file found at origin root.',
    evidence: robots.found
      ? `HTTP ${robots.statusCode} at ${robots.rawUrl}`
      : `HTTP ${robots.statusCode ?? 'unreachable'} at ${robots.rawUrl}`,
    recommendation: robots.found
      ? 'Declare explicit per-bot AI policies (separate Search bots from Training scrapers) and reference your sitemap.'
      : 'Publish /robots.txt explicitly welcoming AI search crawlers and linking to /sitemap.xml.',
    potentialGain: 3 - robotsFilePts,
  });

  const sitemapPts = sitemap.found ? (sitemap.hasLastMod ? 3 : 2) : 0;
  checks.push({
    id: 'xml-sitemap-freshness',
    pillar: 'crawler_access',
    title: 'XML Sitemap Discovery & Freshness Signals',
    status: deriveStatus(sitemapPts, 3),
    score: sitemapPts,
    maxScore: 3,
    impact: 'high',
    effort: '15 min',
    summary: sitemap.found
      ? `XML sitemap active with ${sitemap.urlCount} ${sitemap.isSitemapIndex ? 'child sitemaps' : 'URLs'}.`
      : 'No valid XML sitemap discovered at /sitemap.xml or in robots.txt.',
    evidence: sitemap.found
      ? `HTTP ${sitemap.statusCode}, lastmod=${sitemap.hasLastMod ? 'present' : 'missing'}, entries=${sitemap.urlCount}`
      : `HTTP ${sitemap.statusCode ?? 'none'} at ${sitemap.url}`,
    recommendation: sitemap.found
      ? sitemap.hasLastMod
        ? 'Keep <lastmod> timestamps accurate on content refreshes so AI retrieval pipelines re-crawl promptly.'
        : 'Add ISO-8601 <lastmod> tags to sitemap entries to accelerate AI re-indexing.'
      : 'Generate and publish /sitemap.xml with <lastmod> dates and declare it in robots.txt.',
    potentialGain: 3 - sitemapPts,
  });

  // =========================================================================
  // PILLAR 2: LLM DISCOVERY PROTOCOL — llms.txt (15 pts)
  // =========================================================================
  const llmsFoundPts = llms.found && llms.validFormat ? 9 : llms.found ? 5 : 0;
  checks.push({
    id: 'llms-txt-present',
    pillar: 'llm_discovery',
    title: 'Standard /llms.txt AI Discovery Manifest',
    status: deriveStatus(llmsFoundPts, 9),
    score: llmsFoundPts,
    maxScore: 9,
    impact: 'high',
    effort: '5 min',
    summary:
      llms.found && llms.validFormat
        ? `Valid /llms.txt found (~${llms.estimatedTokens.toLocaleString()} tokens, ${llms.linkCount} curated links).`
        : llms.isSoft404Html
          ? '/llms.txt returned HTML instead of Markdown (SPA soft-404 trap).'
          : 'No /llms.txt manifest found at root.',
    evidence: llms.found
      ? `HTTP ${llms.statusCode}, H1=${llms.hasH1Title}, Quote=${llms.hasSummaryBlockquote}, Sections=${llms.sectionCount}, Links=${llms.linkCount}`
      : llms.isSoft404Html
        ? `HTTP ${llms.statusCode} served text/html fallback page instead of text/markdown`
        : `HTTP ${llms.statusCode ?? 'not found'} at ${llms.url}`,
    recommendation:
      llms.found && llms.validFormat
        ? 'Keep /llms.txt updated with your canonical docs, pricing, and benchmark pages.'
        : 'Deploy the tailored /llms.txt generated in the Fix Studio to your site root (/public/llms.txt) so LLM agents can map your core product facts in 1 request.',
    potentialGain: 9 - llmsFoundPts,
  });

  const llmsStructurePts =
    llms.found && llms.hasH1Title && llms.hasSummaryBlockquote && llms.linkCount >= 3
      ? 4
      : llms.found && (llms.hasH1Title || llms.linkCount > 0)
        ? 2
        : 0;
  checks.push({
    id: 'llms-txt-spec-quality',
    pillar: 'llm_discovery',
    title: 'llmstxt.org Structural Compliance',
    status: deriveStatus(llmsStructurePts, 4),
    score: llmsStructurePts,
    maxScore: 4,
    impact: 'medium',
    effort: '5 min',
    summary:
      llmsStructurePts === 4
        ? 'Follows llmstxt.org spec: H1 brand heading, summary blockquote, and categorized Markdown links.'
        : 'Missing recommended llmstxt.org structural sections (H1, > summary, ## links).',
    evidence: `H1=${llms.hasH1Title ? 'yes' : 'no'}, Blockquote=${llms.hasSummaryBlockquote ? 'yes' : 'no'}, Links=${llms.linkCount}`,
    recommendation:
      'Include an H1 site name, a 1-2 sentence blockquote positioning summary, and Markdown links organized under ## H2 sections.',
    potentialGain: 4 - llmsStructurePts,
  });

  const llmsFullPts = llms.fullTxtFound ? 2 : 0;
  checks.push({
    id: 'llms-full-txt',
    pillar: 'llm_discovery',
    title: 'Extended /llms-full.txt Context Corpus',
    status: llms.fullTxtFound ? 'pass' : 'warn',
    score: llmsFullPts,
    maxScore: 2,
    impact: 'low',
    effort: '15 min',
    summary: llms.fullTxtFound
      ? '/llms-full.txt detected for single-fetch full documentation ingestion.'
      : 'Optional /llms-full.txt not detected.',
    evidence: `HTTP ${llms.fullTxtStatusCode ?? 'not found'}`,
    recommendation:
      'Publish /llms-full.txt consolidating key product specs, pricing tiers, and API references into clean Markdown for deep agent retrieval.',
    potentialGain: 2 - llmsFullPts,
  });

  // =========================================================================
  // PILLAR 3: ENTITY & SCHEMA GRAPH (20 pts)
  // =========================================================================
  const hasValidJsonLd = html.jsonLdCount > 0 && html.schemaTypes.length > 0 && html.jsonLdParseErrors === 0;
  const jsonLdPts = hasValidJsonLd ? 7 : html.jsonLdCount > 0 ? 3 : 0;

  checks.push({
    id: 'json-ld-present',
    pillar: 'structured_data',
    title: 'Valid JSON-LD Structured Data Graph',
    status: deriveStatus(jsonLdPts, 7),
    score: jsonLdPts,
    maxScore: 7,
    impact: 'critical',
    effort: '15 min',
    summary: hasValidJsonLd
      ? `${html.jsonLdCount} valid JSON-LD block(s) declaring ${html.schemaTypes.length} schema type(s).`
      : html.jsonLdParseErrors > 0
        ? `${html.jsonLdParseErrors} JSON-LD script block(s) failed JSON parsing.`
        : 'No JSON-LD structured data detected on the page.',
    evidence:
      html.schemaTypes.length > 0
        ? `Detected @type: ${html.schemaTypes.slice(0, 8).join(', ')}`
        : '0 application/ld+json blocks parsed',
    recommendation: hasValidJsonLd
      ? 'Keep JSON-LD synced with visible copy so LLM entity resolvers verify consistent facts.'
      : 'Inject the auto-generated Organization + WebSite + FAQPage JSON-LD patch from the Fix Studio into <head>.',
    potentialGain: 7 - jsonLdPts,
  });

  const highValueTypes = [
    'Organization',
    'SoftwareApplication',
    'WebApplication',
    'Product',
    'FAQPage',
    'Article',
    'TechArticle',
    'BlogPosting',
    'HowTo',
    'WebSite',
  ];
  const matchedHighValue = html.schemaTypes.filter((t) =>
    highValueTypes.some((hv) => hv.toLowerCase() === t.toLowerCase())
  );
  const hasSameAs = html.schemaNodes.some((n) => n.hasSameAs);
  const richnessPts =
    Math.min(4, matchedHighValue.length * 2) + (hasSameAs ? 3 : 0);

  checks.push({
    id: 'entity-authority-schema',
    pillar: 'structured_data',
    title: 'High-Citation Entity Types & sameAs Knowledge Links',
    status: deriveStatus(richnessPts, 7),
    score: richnessPts,
    maxScore: 7,
    impact: 'high',
    effort: '15 min',
    summary:
      matchedHighValue.length > 0
        ? `Found high-value AI entity schemas (${matchedHighValue.join(', ')}); sameAs=${hasSameAs ? 'present' : 'missing'}.`
        : 'Missing core entity types (Organization, Product/SoftwareApplication, FAQPage) and sameAs links.',
    evidence: `High-value schemas: ${matchedHighValue.join(', ') || 'none'}; sameAs links: ${hasSameAs ? 'detected' : 'missing'}`,
    recommendation:
      'Add Organization with sameAs links (GitHub, LinkedIn, X, Wikipedia/Wikidata) plus FAQPage or SoftwareApplication schema so LLMs disambiguate your brand entity.',
    potentialGain: 7 - richnessPts,
  });

  const metaRichnessPts =
    (html.title.length >= 15 && html.title.length <= 75 ? 2 : html.title.length > 0 ? 1 : 0) +
    (html.metaDescription.length >= 50 ? 2 : html.metaDescription.length > 0 ? 1 : 0) +
    (html.ogTitle && html.ogDescription && html.ogImage ? 2 : html.ogTitle ? 1 : 0);

  checks.push({
    id: 'meta-og-entity-card',
    pillar: 'structured_data',
    title: 'Title, Meta Description & OpenGraph Citation Cards',
    status: deriveStatus(metaRichnessPts, 6),
    score: metaRichnessPts,
    maxScore: 6,
    impact: 'medium',
    effort: '15 min',
    summary:
      metaRichnessPts >= 5
        ? 'Complete title, meta description, and OpenGraph tags for rich AI citation cards.'
        : 'Incomplete title, meta description, or OpenGraph metadata.',
    evidence: `Title=${html.title.length} chars, MetaDesc=${html.metaDescription.length} chars, OG=${html.ogTitle ? 'title' : '-'}/${html.ogImage ? 'image' : '-'}`,
    recommendation:
      'Ensure a crisp 30–65 char <title>, a factual 120–160 char meta description, and og:title/og:description/og:image for citation previews in Perplexity and ChatGPT.',
    potentialGain: 6 - metaRichnessPts,
  });

  // =========================================================================
  // PILLAR 4: ANSWER-FIRST CONTENT CITABILITY (20 pts)
  // =========================================================================
  const ssrPts = html.looksLikeCsrShell ? 0 : html.wordCount >= 250 ? 6 : html.wordCount >= 100 ? 4 : 2;
  checks.push({
    id: 'ssr-extractable-copy',
    pillar: 'content_citability',
    title: 'Server-Rendered Extractable Copy (Zero CSR Blindness)',
    status: deriveStatus(ssrPts, 6),
    score: ssrPts,
    maxScore: 6,
    impact: 'critical',
    effort: 'Dev sprint',
    summary: html.looksLikeCsrShell
      ? `CSR shell trap detected: only ${html.wordCount} visible words in initial HTML.`
      : `${html.wordCount.toLocaleString()} server-rendered words readable without JavaScript execution.`,
    evidence: `Words=${html.wordCount}, Text-to-HTML ratio=${html.textToHtmlRatio}%, CSR shell=${html.looksLikeCsrShell}`,
    recommendation: html.looksLikeCsrShell
      ? 'Most AI retrieval bots (GPTBot, ClaudeBot, PerplexityBot) do NOT execute heavy client-side JS. Switch key landing/docs routes to SSR or Static Site Generation (SSG).'
      : html.wordCount < 250
        ? 'Expand core product definition, capabilities, and FAQs to 350+ concrete words in initial HTML.'
        : 'Strong server-rendered content directly parsable by zero-JS LLM crawlers.',
    potentialGain: 6 - ssrPts,
  });

  const headingPts =
    (html.h1Count === 1 ? 3 : html.h1Count > 1 ? 1 : 0) +
    (html.h2Count >= 2 ? 2 : html.h2Count === 1 ? 1 : 0) +
    (html.questionHeadingsCount >= 2 ? 2 : html.questionHeadingsCount === 1 ? 1 : 0);

  checks.push({
    id: 'heading-qa-hierarchy',
    pillar: 'content_citability',
    title: 'Semantic Heading Hierarchy & Question-Anchored Sections',
    status: deriveStatus(headingPts, 7),
    score: headingPts,
    maxScore: 7,
    impact: 'high',
    effort: '30 min',
    summary: `H1=${html.h1Count}, H2=${html.h2Count}, H3=${html.h3Count}, question-phrased headings=${html.questionHeadingsCount}.`,
    evidence:
      html.headings.length > 0
        ? `Sample headings: ${html.headings
            .slice(0, 3)
            .map((h) => `H${h.level}:"${h.text.slice(0, 36)}"`)
            .join(' | ')}`
        : 'No H1-H3 headings detected',
    recommendation:
      'Use exactly one clear H1, descriptive H2 sections, and at least 2–3 question-phrased H2/H3 headings ("How does X work?", "What does X cost?") followed immediately by a 40-60 word direct answer.',
    potentialGain: 7 - headingPts,
  });

  const evidencePts =
    (html.conciseAnswerBlocks >= 3 ? 3 : html.conciseAnswerBlocks >= 1 ? 2 : 0) +
    (html.listCount >= 2 || html.tableCount >= 1 ? 2 : html.listCount >= 1 ? 1 : 0) +
    (html.statMentionsCount >= 3 ? 2 : html.statMentionsCount >= 1 ? 1 : 0);

  checks.push({
    id: 'rag-chunk-evidence-density',
    pillar: 'content_citability',
    title: 'RAG-Friendly Answer Blocks & Quantitative Evidence Density',
    status: deriveStatus(evidencePts, 7),
    score: evidencePts,
    maxScore: 7,
    impact: 'high',
    effort: '30 min',
    summary: `${html.conciseAnswerBlocks} concise answer paragraphs, ${html.tableCount} table(s), ${html.listCount} list(s), ${html.statMentionsCount} quantitative figure(s).`,
    evidence: `Answer blocks (22-95w)=${html.conciseAnswerBlocks}, Tables=${html.tableCount}, Lists=${html.listCount}, Metrics/Stats=${html.statMentionsCount}`,
    recommendation:
      'AI models heavily prefer self-contained 40–60 word declarative paragraphs, comparison tables, and verifiable numbers/benchmarks over vague marketing slogans.',
    potentialGain: 7 - evidencePts,
  });

  // =========================================================================
  // PILLAR 5: TECHNICAL & RETRIEVAL PERFORMANCE (15 pts)
  // =========================================================================
  const ttfbPts = ttfbMs <= 450 ? 6 : ttfbMs <= 1000 ? 4 : ttfbMs <= 2000 ? 2 : 0;
  checks.push({
    id: 'ttfb-crawl-latency',
    pillar: 'technical_retrieval',
    title: 'Low TTFB Retrieval Speed for Real-Time AI Browsing',
    status: deriveStatus(ttfbPts, 6),
    score: ttfbPts,
    maxScore: 6,
    impact: 'high',
    effort: '30 min',
    summary: `Measured live TTFB: ${ttfbMs} ms (HTTP ${httpStatus}).`,
    evidence: `TTFB=${ttfbMs} ms, HTML payload=${(html.htmlBytes / 1024).toFixed(1)} KB`,
    recommendation:
      ttfbPts >= 5
        ? 'Fast edge response well inside real-time AI browsing timeouts.'
        : 'Enable CDN edge caching / static generation to bring TTFB under 450 ms; slow pages get dropped by real-time RAG fetchers.',
    potentialGain: 6 - ttfbPts,
  });

  const landmarkCount = Object.values(html.semanticLandmarks).filter(Boolean).length;
  const semanticHtmlPts =
    (landmarkCount >= 3 ? 3 : landmarkCount >= 1 ? 2 : 0) +
    (html.lang ? 2 : 0);

  checks.push({
    id: 'semantic-html5-landmarks',
    pillar: 'technical_retrieval',
    title: 'Semantic HTML5 Landmarks & Language Declaration',
    status: deriveStatus(semanticHtmlPts, 5),
    score: semanticHtmlPts,
    maxScore: 5,
    impact: 'medium',
    effort: '15 min',
    summary: `${landmarkCount}/5 HTML5 landmarks detected; lang="${html.lang || 'missing'}".`,
    evidence: `Landmarks: ${Object.entries(html.semanticLandmarks)
      .filter(([, v]) => v)
      .map(([k]) => `<${k}>`)
      .join(', ') || 'none'}`,
    recommendation:
      'Wrap primary content in <main> and <article> tags and declare <html lang="en"> so HTML-to-Markdown extractors strip boilerplate nav cleanly.',
    potentialGain: 5 - semanticHtmlPts,
  });

  const httpsCanonicalPts =
    (protocol === 'https:' ? 2 : 0) + (html.canonicalUrl ? 2 : 0);

  checks.push({
    id: 'https-canonical-hygiene',
    pillar: 'technical_retrieval',
    title: 'HTTPS Security & Canonical URL Consolidation',
    status: deriveStatus(httpsCanonicalPts, 4),
    score: httpsCanonicalPts,
    maxScore: 4,
    impact: 'medium',
    effort: '5 min',
    summary: `Protocol=${protocol.replace(':', '').toUpperCase()}, canonical=${html.canonicalUrl ? 'declared' : 'missing'}.`,
    evidence: `Canonical="${html.canonicalUrl || 'missing'}"`,
    recommendation:
      'Serve strictly over HTTPS with an explicit <link rel="canonical"> tag so AI citation indexes consolidate authority to one URL.',
    potentialGain: 4 - httpsCanonicalPts,
  });

  // =========================================================================
  // PILLAR 6: CITATION TRUST & ATTRIBUTION (10 pts)
  // =========================================================================
  const attributionPts =
    (html.hasAuthorSignal ? 2 : 0) + (html.hasDateSignal ? 2 : 0);
  checks.push({
    id: 'author-freshness-signals',
    pillar: 'trust_attribution',
    title: 'Author Attribution & Publication/Update Timestamps',
    status: deriveStatus(attributionPts, 4),
    score: attributionPts,
    maxScore: 4,
    impact: 'medium',
    effort: '15 min',
    summary: `Author/publisher signal=${html.hasAuthorSignal ? 'found' : 'missing'}, Date/Freshness signal=${html.hasDateSignal ? 'found' : 'missing'}.`,
    evidence: `Author=${html.hasAuthorSignal}, DateModified/Time=${html.hasDateSignal}`,
    recommendation:
      'Expose clear publisher/author attribution and visible <time datetime="..."> / dateModified schema to strengthen E-E-A-T freshness weighting.',
    potentialGain: 4 - attributionPts,
  });

  const trustNavPts =
    (html.hasAboutOrContactLink ? 2 : 0) +
    (html.hasPricingOrDocsLink ? 2 : 0) +
    (html.externalLinksCount >= 2 ? 2 : html.externalLinksCount >= 1 ? 1 : 0);

  checks.push({
    id: 'brand-transparency-links',
    pillar: 'trust_attribution',
    title: 'Verifiable Brand Trust, Docs/Pricing & External References',
    status: deriveStatus(trustNavPts, 6),
    score: trustNavPts,
    maxScore: 6,
    impact: 'medium',
    effort: '15 min',
    summary: `About/Trust=${html.hasAboutOrContactLink ? 'yes' : 'no'}, Docs/Pricing=${html.hasPricingOrDocsLink ? 'yes' : 'no'}, External refs=${html.externalLinksCount}.`,
    evidence: `External outbound links=${html.externalLinksCount}, Internal mapped links=${html.internalLinks.length}`,
    recommendation:
      'Link clearly to Pricing, Documentation, About/Security pages, and cite verifiable third-party standards/benchmarks to build LLM citation confidence.',
    potentialGain: 6 - trustNavPts,
  });

  // Aggregate pillars
  const pillars: PillarScore[] = PILLAR_DEFINITIONS.map((def) => {
    const pChecks = checks.filter((c) => c.pillar === def.id);
    const score = pChecks.reduce((acc, c) => acc + c.score, 0);
    const maxScore = pChecks.reduce((acc, c) => acc + c.maxScore, 0);
    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    return {
      id: def.id,
      label: def.label,
      shortLabel: def.shortLabel,
      weight: def.weight,
      score,
      maxScore,
      percentage,
      status: deriveStatus(score, maxScore),
      passedCount: pChecks.filter((c) => c.status === 'pass').length,
      totalCount: pChecks.length,
    };
  });

  const overallScore = Math.max(
    0,
    Math.min(100, pillars.reduce((sum, p) => sum + p.score, 0))
  );

  // Sort checks by potentialGain descending for remediation priority
  const sortedChecks = [...checks].sort((a, b) => b.potentialGain - a.potentialGain);

  return {
    overallScore,
    grade: scoreToGrade(overallScore),
    readinessTier: scoreToTier(overallScore),
    pillars,
    checks: sortedChecks,
  };
}
