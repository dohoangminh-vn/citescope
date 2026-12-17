import { NextResponse } from 'next/server';
import { COMPARISON_MATCHUPS } from '@/data/partners';

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://citescope.app').replace(/\/$/, '');
}

export function GET() {
  const base = getSiteUrl();
  const today = new Date().toISOString().slice(0, 10);

  const staticRoutes = [
    { path: '/', priority: '1.0', freq: 'daily' },
    { path: '/benchmarks', priority: '0.95', freq: 'weekly' },
    { path: '/tools', priority: '0.9', freq: 'weekly' },
    ...COMPARISON_MATCHUPS.map((m) => ({
      path: `/compare/${m.slug}`,
      priority: '0.85',
      freq: 'weekly',
    })),
    { path: '/llms.txt', priority: '0.8', freq: 'weekly' },
    { path: '/llms-full.txt', priority: '0.7', freq: 'weekly' },
  ];

  const entries = staticRoutes
    .map(
      (r) => `  <url>
    <loc>${base}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.freq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
}
