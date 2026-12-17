import type { FixKit, HtmlAnalysis, RobotsAnalysis, SitemapAnalysis } from './types';

function cleanBrandName(title: string, hostname: string): string {
  if (!title) return hostname.replace(/^www\./, '');
  const parts = title.split(/[|\-–—:·]/).map((s) => s.trim()).filter(Boolean);
  if (parts.length > 1) {
    // Prefer shortest meaningful brand segment
    const sorted = [...parts].sort((a, b) => a.length - b.length);
    if (sorted[0] && sorted[0].length >= 2 && sorted[0].length <= 36) {
      return sorted[0];
    }
  }
  return title.slice(0, 48).trim();
}

export function generateLlmsTxt(params: {
  origin: string;
  hostname: string;
  html: HtmlAnalysis;
  sitemap: SitemapAnalysis;
}): string {
  const { origin, hostname, html, sitemap } = params;
  const brand = cleanBrandName(html.title, hostname);
  const summary =
    html.metaDescription ||
    html.ogDescription ||
    html.extractableExcerpts[0] ||
    `${brand} official website, documentation, and product reference at ${origin}.`;

  const docsLinks: Array<{ text: string; href: string }> = [];
  const productLinks: Array<{ text: string; href: string }> = [];
  const companyLinks: Array<{ text: string; href: string }> = [];

  for (const link of html.internalLinks) {
    const key = `${link.text} ${link.href}`.toLowerCase();
    if (/\b(doc|api|guide|reference|tutorial|changelog|sdk|faq|help)\b/.test(key)) {
      docsLinks.push(link);
    } else if (/\b(pric|feature|product|solution|platform|integrat|enterprise|demo|use-case)\b/.test(key)) {
      productLinks.push(link);
    } else {
      companyLinks.push(link);
    }
  }

  const lines: string[] = [
    `# ${brand}`,
    '',
    `> ${summary.replace(/\r?\n/g, ' ').trim()}`,
    '',
    `Canonical Origin: ${origin}`,
    '',
  ];

  if (productLinks.length > 0) {
    lines.push('## Product & Pricing');
    for (const l of productLinks.slice(0, 8)) {
      lines.push(`- [${l.text}](${l.href})`);
    }
    lines.push('');
  }

  if (docsLinks.length > 0) {
    lines.push('## Documentation & Technical Guides');
    for (const l of docsLinks.slice(0, 8)) {
      lines.push(`- [${l.text}](${l.href})`);
    }
    lines.push('');
  }

  if (companyLinks.length > 0) {
    lines.push('## Key Pages & Resources');
    for (const l of companyLinks.slice(0, 8)) {
      lines.push(`- [${l.text}](${l.href})`);
    }
    lines.push('');
  }

  if (productLinks.length === 0 && docsLinks.length === 0 && companyLinks.length === 0) {
    lines.push('## Core Pages');
    lines.push(`- [Home](${origin}/)`);
    for (const u of sitemap.sampleUrls.slice(0, 6)) {
      lines.push(`- [${u.replace(origin, '') || '/'}](${u})`);
    }
    lines.push('');
  }

  lines.push('## Optional');
  lines.push(`- [XML Sitemap](${sitemap.found ? sitemap.url : `${origin}/sitemap.xml`})`);
  lines.push(`- [Robots Policy](${origin}/robots.txt)`);

  return lines.join('\n');
}

export function generateRobotsPolicies(params: {
  origin: string;
  robots: RobotsAnalysis;
  sitemap: SitemapAnalysis;
}): {
  smart: string;
  allowAll: string;
  strict: string;
} {
  const sitemapUrl =
    params.robots.sitemapUrls[0] ||
    (params.sitemap.found ? params.sitemap.url : `${params.origin}/sitemap.xml`);

  const smart = [
    '# CiteScope Recommended Policy: Smart AI Citation Visibility',
    '# Permits live AI search & citation bots while restricting foundation-model training scrapers.',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    '# AI Search & Live Citation Bots (ALLOW for traffic & citations)',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Applebot',
    'Allow: /',
    '',
    '# AI Model Training Scrapers (Optional Opt-Out)',
    'User-agent: GPTBot',
    'Disallow: /',
    '',
    'User-agent: ClaudeBot',
    'Disallow: /',
    '',
    'User-agent: Google-Extended',
    'Disallow: /',
    '',
    'User-agent: CCBot',
    'Disallow: /',
    '',
    'User-agent: Bytespider',
    'Disallow: /',
    '',
    `Sitemap: ${sitemapUrl}`,
  ].join('\n');

  const allowAll = [
    '# CiteScope Policy: Maximum AI Visibility (Search + Training Allowed)',
    '# Maximizes brand presence across both live AI search citations and future foundation models.',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    `Sitemap: ${sitemapUrl}`,
  ].join('\n');

  const strict = [
    '# CiteScope Policy: Strict AI Protection (Classic Search Only)',
    '# Blocks all AI training crawlers and most third-party AI scrapers.',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Disallow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Disallow: /',
    '',
    'User-agent: ClaudeBot',
    'Disallow: /',
    '',
    'User-agent: Claude-SearchBot',
    'Disallow: /',
    '',
    'User-agent: PerplexityBot',
    'Disallow: /',
    '',
    'User-agent: Google-Extended',
    'Disallow: /',
    '',
    'User-agent: CCBot',
    'Disallow: /',
    '',
    'User-agent: Meta-ExternalAgent',
    'Disallow: /',
    '',
    'User-agent: Bytespider',
    'Disallow: /',
    '',
    `Sitemap: ${sitemapUrl}`,
  ].join('\n');

  return { smart, allowAll, strict };
}

export function generateJsonLdPatch(params: {
  origin: string;
  finalUrl: string;
  hostname: string;
  html: HtmlAnalysis;
}): string {
  const { origin, finalUrl, hostname, html } = params;
  const brand = cleanBrandName(html.title, hostname);
  const description =
    html.metaDescription ||
    html.ogDescription ||
    `${brand} official web platform and documentation.`;

  const questionHeadings = html.headings.filter((h) => h.isQuestion).slice(0, 3);
  const faqEntries =
    questionHeadings.length > 0
      ? questionHeadings.map((h, i) => ({
          '@type': 'Question',
          name: h.text,
          acceptedAnswer: {
            '@type': 'Answer',
            text:
              html.extractableExcerpts[i] ||
              `Provide a concise 40–60 word direct factual answer explaining ${h.text.toLowerCase()}.`,
          },
        }))
      : [
          {
            '@type': 'Question',
            name: `What is ${brand}?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: description,
            },
          },
          {
            '@type': 'Question',
            name: `How do teams get started with ${brand}?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Visit ${finalUrl} to review documentation, transparent pricing tiers, and onboarding guides.`,
            },
          },
        ];

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: brand,
        url: origin,
        description,
        sameAs: [
          `https://github.com/${hostname.split('.')[0]}`,
          `https://www.linkedin.com/company/${hostname.split('.')[0]}`,
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: origin,
        name: brand,
        description,
        publisher: {
          '@id': `${origin}/#organization`,
        },
        dateModified: new Date().toISOString().split('T')[0],
      },
      {
        '@type': 'FAQPage',
        '@id': `${finalUrl}#faq`,
        mainEntity: faqEntries,
      },
    ],
  };

  return `<script type="application/ld+json">\n${JSON.stringify(graph, null, 2)}\n</script>`;
}

export function buildFixKit(params: {
  auditId: string;
  origin: string;
  finalUrl: string;
  hostname: string;
  html: HtmlAnalysis;
  robots: RobotsAnalysis;
  sitemap: SitemapAnalysis;
}): FixKit {
  const llmsTxt = generateLlmsTxt({
    origin: params.origin,
    hostname: params.hostname,
    html: params.html,
    sitemap: params.sitemap,
  });

  const robotsPolicies = generateRobotsPolicies({
    origin: params.origin,
    robots: params.robots,
    sitemap: params.sitemap,
  });

  const jsonLdPatch = generateJsonLdPatch({
    origin: params.origin,
    finalUrl: params.finalUrl,
    hostname: params.hostname,
    html: params.html,
  });

  const badgePath = `/api/badge?id=${encodeURIComponent(params.auditId)}`;
  const reportPath = `/report/${encodeURIComponent(params.auditId)}`;

  return {
    llmsTxt,
    robotsTxtSmartPolicy: robotsPolicies.smart,
    robotsTxtAllowAllPolicy: robotsPolicies.allowAll,
    robotsTxtStrictPolicy: robotsPolicies.strict,
    jsonLdPatch,
    embedBadgeMarkdown: `[![CiteScope AI Search Readiness](${badgePath})](${reportPath})`,
    embedBadgeHtml: `<a href="${reportPath}" target="_blank" rel="noopener noreferrer"><img src="${badgePath}" alt="CiteScope AI Search Readiness Score" height="28" /></a>`,
  };
}
