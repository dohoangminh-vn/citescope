import { NextResponse } from 'next/server';

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://citescope.app').replace(/\/$/, '');
}

export function GET() {
  const base = getSiteUrl();
  const content = [
    '# CiteScope — AI Search Visibility & GEO Intelligence Platform',
    '',
    '> CiteScope is a B2B Generative Engine Optimization (GEO) SaaS platform that crawls live websites in real time, evaluates 12 AI search and training bots under RFC 9309, validates /llms.txt and Schema.org JSON-LD graphs, and generates deploy-ready code fixes and white-label PDF agency reports.',
    '',
    `Canonical Origin: ${base}`,
    'Pricing: Starter $0/mo (5 live audits/day) | Growth SaaS $49/mo ($39/mo annual) | Agency White-Label $199/mo ($159/mo annual)',
    '',
    '## Core Capabilities',
    `- [Live GEO Auditor & 6-Pillar Scoring Engine](${base}/): Transparent 0-100 readiness score across AI Crawler Access (20), LLM Discovery /llms.txt (15), Entity & Schema Graph (20), Answer-First Citability (20), Retrieval Performance (15), and Trust & Attribution (10).`,
    `- [One-Click Production Fix Studio](${base}/): Synthesizes custom /llms.txt, 3-mode AI robots.txt policies, linked JSON-LD @graph patches, and live SVG verification badges.`,
    `- [Live Competitor GEO Battle Mode](${base}/): Parallel live crawl of two domains with overlaid 6-axis radar footprint and ranked win playbook.`,
    `- [White-Label Agency Executive PDF Reports](${base}/): Permanent shareable report permalinks with custom agency rebranding.`,
    '',
    '## Optional',
    `- [Extended Technical Documentation (llms-full.txt)](${base}/llms-full.txt)`,
    `- [XML Sitemap](${base}/sitemap.xml)`,
    `- [Dynamic Verification Badge API](${base}/api/badge)`,
  ].join('\n');

  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
}
