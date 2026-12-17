import { NextResponse } from 'next/server';
import { COMPARISON_MATCHUPS } from '@/data/partners';

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://citescope.app').replace(/\/$/, '');
}

export function GET() {
  const base = getSiteUrl();
  const content = [
    '# CiteScope — Free AI Search Visibility (GEO) Auditor & Stack Benchmarks',
    '',
    '> CiteScope is a 100% free, unlimited Generative Engine Optimization (GEO) diagnostic platform that crawls live websites across 12 AI crawlers, validates /llms.txt and Schema.org JSON-LD, synthesizes ready-to-deploy fixes, and publishes original live SaaS GEO benchmarks and tool comparisons.',
    '',
    `Canonical Origin: ${base}`,
    'Access Model: 100% Free Unlimited Live Audits (supported by vetted software partner recommendations)',
    '',
    '## Core Free Tools & Original Benchmarks',
    `- [Free Live GEO Auditor & Fix Studio](${base}/): Instant 6-pillar score (0-100), 12-bot RFC 9309 matrix, tailored /llms.txt + robots.txt + JSON-LD generator, Competitor Battle Mode, and printable PDF reports.`,
    `- [2026 SaaS & AI Search Visibility Benchmark Leaderboard](${base}/benchmarks): Live crawl study of 15 top SaaS sites (PostHog 97, Supabase 96, Clerk 96, Stripe 93, Linear 75, Anthropic 73, Astro 62).`,
    `- [Best GEO, AI Visibility & Fast Edge Hosting Tools (2026-2027)](${base}/tools): Independent comparison of Semrush AI Visibility, Surfer SEO, Cloudways, Hostinger, HubSpot, and GetResponse.`,
    '',
    '## Head-to-Head Buying Guides',
    ...COMPARISON_MATCHUPS.map((m) => `- [${m.title}](${base}/compare/${m.slug}): ${m.subtitle}`),
    '',
    '## Optional',
    `- [Extended Reference Corpus (llms-full.txt)](${base}/llms-full.txt)`,
    `- [XML Sitemap](${base}/sitemap.xml)`,
  ].join('\n');

  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
}
