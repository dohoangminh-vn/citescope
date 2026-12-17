import { NextResponse } from 'next/server';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const host = searchParams.get('host')?.slice(0, 48);
  const score = searchParams.get('score')?.slice(0, 4);
  const grade = searchParams.get('grade')?.slice(0, 4);
  const tier = searchParams.get('tier')?.slice(0, 28);

  const isReportCard = Boolean(host && score);
  const scoreNum = Number(score ?? 0);
  const badgeColor =
    scoreNum >= 85 ? '#059669' : scoreNum >= 70 ? '#2563EB' : scoreNum >= 50 ? '#D97706' : '#DC2626';

  const svg = isReportCard
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0F172A"/>
  <rect x="44" y="44" width="1112" height="542" rx="24" fill="#F8FAFC"/>
  <rect x="92" y="96" width="330" height="38" rx="19" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.2"/>
  <text x="116" y="121" font-family="ui-monospace,monospace" font-size="16" font-weight="700" fill="#1D4ED8">CITESCOPE LIVE GEO AUDIT</text>
  <text x="92" y="232" font-family="system-ui,sans-serif" font-size="58" font-weight="800" fill="#0F172A">${escapeXml(host!)}</text>
  <text x="92" y="295" font-family="system-ui,sans-serif" font-size="26" font-weight="600" fill="#475569">AI Search Visibility Score for ChatGPT, Perplexity, Claude &amp; Gemini</text>
  <rect x="92" y="346" width="420" height="118" rx="18" fill="${badgeColor}"/>
  <text x="128" y="418" font-family="ui-monospace,monospace" font-size="60" font-weight="800" fill="#FFFFFF">${escapeXml(score!)}/100</text>
  <text x="366" y="398" font-family="ui-monospace,monospace" font-size="30" font-weight="800" fill="#FFFFFF">${escapeXml(grade || '')}</text>
  <text x="366" y="434" font-family="system-ui,sans-serif" font-size="18" font-weight="600" fill="#FFFFFF" opacity="0.92">${escapeXml(tier || 'Verified')}</text>
  <text x="92" y="534" font-family="ui-monospace,monospace" font-size="18" font-weight="600" fill="#64748B">Audit any website live · 12 AI Bots · /llms.txt · JSON-LD Fix Studio</text>
</svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0F172A"/>
  <rect x="44" y="44" width="1112" height="542" rx="24" fill="#F8FAFC"/>
  <rect x="92" y="96" width="380" height="38" rx="19" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.2"/>
  <text x="116" y="121" font-family="ui-monospace,monospace" font-size="16" font-weight="700" fill="#1D4ED8">GEO · AI SEARCH INTELLIGENCE</text>
  <text x="92" y="232" font-family="system-ui,sans-serif" font-size="66" font-weight="800" fill="#0F172A">CiteScope</text>
  <text x="92" y="304" font-family="system-ui,sans-serif" font-size="30" font-weight="600" fill="#2563EB">Is your website invisible to ChatGPT, Perplexity &amp; Gemini?</text>
  <text x="92" y="374" font-family="system-ui,sans-serif" font-size="22" fill="#475569">Live 12-Bot AI Crawler Matrix · /llms.txt &amp; JSON-LD Fix Studio · Competitor Battle Mode</text>
  <line x1="92" y1="454" x2="1108" y2="454" stroke="#E2E8F0" stroke-width="2"/>
  <text x="92" y="514" font-family="ui-monospace,monospace" font-size="19" font-weight="700" fill="#059669">Zero mock scores · Ready-to-deploy code fixes · White-Label Agency PDFs</text>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
