import { NextResponse } from 'next/server';
import { z } from 'zod';
import { runLiveGeoAudit } from '@/lib/geo/crawler';
import { buildComparisonReport } from '@/lib/geo/compare';
import { saveAuditReport, saveComparisonReport } from '@/lib/db';
import { checkAuditQuota, consumeAuditQuota } from '@/lib/licensing';

const CompareRequestSchema = z.object({
  primaryUrl: z.string().trim().min(3, 'Enter your website URL').max(2048),
  competitorUrl: z.string().trim().min(3, 'Enter a competitor website URL').max(2048),
});

export async function POST(request: Request) {
  try {
    const quota = await checkAuditQuota(request);
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error: `Free daily limit reached (${quota.limit} live audits/day). Upgrade to Growth or Agency for unlimited Competitor Battles.`,
          code: 'QUOTA_EXCEEDED',
          quota,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = CompareRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Both primaryUrl and competitorUrl are required.' },
        { status: 400 }
      );
    }

    const [primary, competitor] = await Promise.all([
      runLiveGeoAudit(parsed.data.primaryUrl),
      runLiveGeoAudit(parsed.data.competitorUrl),
    ]);

    await Promise.all([saveAuditReport(primary), saveAuditReport(competitor)]);

    const comparison = buildComparisonReport(primary, competitor);
    await saveComparisonReport(comparison);
    await consumeAuditQuota(request);

    return NextResponse.json(comparison, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Competitor comparison failed.';
    const isClientError =
      message.includes('Invalid URL') ||
      message.includes('blocked') ||
      message.includes('DNS resolution failed');
    return NextResponse.json({ error: message }, { status: isClientError ? 400 : 502 });
  }
}
