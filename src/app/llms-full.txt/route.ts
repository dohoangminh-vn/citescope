import { NextResponse } from 'next/server';

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://citescope.app').replace(/\/$/, '');
}

export function GET() {
  const base = getSiteUrl();
  const content = [
    '# CiteScope — Complete Product & GEO Scoring Reference',
    '',
    '> CiteScope helps B2B SaaS growth teams and SEO/GEO agencies measure, benchmark, and fix website visibility inside ChatGPT Search, Perplexity, Claude, and Google Gemini.',
    '',
    `Website: ${base}`,
    '',
    '## 1. Transparent 6-Pillar Scoring Formula (100 Points Total)',
    '- **AI Crawler Access (20 pts)**: Evaluates 12 AI crawlers under RFC 9309 robots.txt rules, separating live AI search bots (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, Googlebot, Applebot) from training scrapers (GPTBot, ClaudeBot, Google-Extended, CCBot, Meta-ExternalAgent, Bytespider), plus X-Robots-Tag and XML sitemap freshness.',
    '- **LLM Discovery Protocol (15 pts)**: Validates /llms.txt and /llms-full.txt per llmstxt.org specification while catching SPA HTML soft-404 traps.',
    '- **Entity & Schema Graph (20 pts)**: Parses all application/ld+json blocks, validates high-citation types (Organization, WebSite, Product, SoftwareApplication, FAQPage, Event), checks sameAs links and OpenGraph metadata.',
    '- **Answer-First Content Citability (20 pts)**: Detects client-side rendering (CSR) blank shells, checks H1-H3 hierarchy and question-phrased headings, counts 22-95 word declarative RAG answer blocks, tables, lists, and quantitative figures.',
    '- **Technical & Retrieval Performance (15 pts)**: Measures live TTFB latency, semantic HTML5 landmarks, HTTPS, and canonical URL consolidation.',
    '- **Citation Trust & Attribution (10 pts)**: Audits author/publisher attribution, publication/update timestamps, transparent trust/pricing/docs navigation, and outbound references.',
    '',
    '## 2. SaaS Pricing Tiers (USD)',
    '| Plan | Monthly | Annual | Included Capabilities |',
    '|---|---:|---:|---|',
    '| Starter | $0 | $0 | 5 live audits/day, 12-bot AI matrix, Fix Studio, live SVG badge |',
    '| Growth SaaS | $49/mo | $39/mo | Unlimited daily audits, Competitor Battle Mode, CSV exports, Gemini Citation Lab |',
    '| Agency White-Label | $199/mo | $159/mo | Custom agency branding on Executive PDF reports, unlimited client workspaces |',
    '',
    '## 3. Frequently Asked Questions',
    '### What makes CiteScope different from legacy SEO crawlers?',
    'Legacy SEO crawlers focus on classic Google ranking factors. CiteScope audits AI-specific citation signals: RFC 9309 separation of AI search vs training bots, llmstxt.org manifest validation with soft-404 detection, CSR shell blindness checks, and generates ready-to-paste llms.txt, robots.txt, and JSON-LD patches.',
    '',
    '### How do agencies monetize CiteScope?',
    'SEO and web agencies activate White-Label Mode to brand shareable Executive PDF audit reports with their own agency name and sell $1,500-$3,000 GEO optimization packages to B2B clients.',
  ].join('\n');

  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
}
