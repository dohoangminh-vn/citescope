import { NextResponse } from 'next/server';

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://citescope.app').replace(/\/$/, '');
}

export function GET() {
  const base = getSiteUrl();
  const body = [
    '# CiteScope — AI Search Visibility & GEO Intelligence Platform',
    '',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Allow: /api/badge',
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
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Applebot',
    'Allow: /',
    '',
    `Sitemap: ${base}/sitemap.xml`,
    `# AI Context Manifest: ${base}/llms.txt`,
  ].join('\n');

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
}
