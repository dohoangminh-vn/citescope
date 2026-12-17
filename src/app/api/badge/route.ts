import { NextResponse } from 'next/server';
import { getAuditReportById, getLatestAuditByHostname } from '@/lib/db';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function scoreColor(score: number): string {
  if (score >= 85) return '#059669';
  if (score >= 70) return '#2563EB';
  if (score >= 50) return '#D97706';
  return '#DC2626';
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id')?.trim();
  const host = searchParams.get('host')?.trim();

  const report = id
    ? await getAuditReportById(id)
    : host
      ? await getLatestAuditByHostname(host)
      : null;

  const leftText = 'CiteScope GEO';
  const rightText = report
    ? `${report.overallScore}/100 · ${report.grade}`
    : 'Not Audited';
  const fill = report ? scoreColor(report.overallScore) : '#64748B';

  const leftWidth = 104;
  const rightWidth = Math.max(88, rightText.length * 7.6 + 22);
  const totalWidth = Math.round(leftWidth + rightWidth);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="28" role="img" aria-label="${escapeXml(leftText)}: ${escapeXml(rightText)}">
  <title>${escapeXml(leftText)}: ${escapeXml(rightText)}</title>
  <clipPath id="r">
    <rect width="${totalWidth}" height="28" rx="6" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${leftWidth}" height="28" fill="#0F172A"/>
    <rect x="${leftWidth}" width="${Math.round(rightWidth)}" height="28" fill="${fill}"/>
  </g>
  <g fill="#FFFFFF" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace" font-size="11.5" font-weight="600">
    <text x="${Math.round(leftWidth / 2)}" y="18">${escapeXml(leftText)}</text>
    <text x="${Math.round(leftWidth + rightWidth / 2)}" y="18">${escapeXml(rightText)}</text>
  </g>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
