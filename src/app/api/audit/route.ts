import { NextResponse } from 'next/server';
import { z } from 'zod';
import { runLiveGeoAudit } from '@/lib/geo/crawler';
import { saveAuditReport } from '@/lib/db';
import { checkAuditQuota, consumeAuditQuota } from '@/lib/licensing';

const AuditRequestSchema = z.object({
  url: z.string().trim().min(3, 'Enter a valid domain or URL').max(2048),
});

export async function POST(request: Request) {
  try {
    const quota = await checkAuditQuota(request);
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error: `Free daily limit reached (${quota.limit} live audits/day). Activate a Growth ($49/mo) or Agency ($199/mo) license key for unlimited daily audits.`,
          code: 'QUOTA_EXCEEDED',
          quota,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = AuditRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid request payload.' },
        { status: 400 }
      );
    }

    const report = await runLiveGeoAudit(parsed.data.url);
    await saveAuditReport(report);
    const updatedQuota = await consumeAuditQuota(request);

    const res = NextResponse.json(report, { status: 200 });
    if (updatedQuota.limit !== null) {
      res.headers.set('X-RateLimit-Limit', String(updatedQuota.limit));
      res.headers.set('X-RateLimit-Remaining', String(updatedQuota.remaining ?? 0));
    }
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected audit error.';
    const isClientError =
      message.includes('Invalid URL') ||
      message.includes('blocked') ||
      message.includes('Unsupported protocol') ||
      message.includes('Please enter') ||
      message.includes('Please provide') ||
      message.includes('DNS resolution failed');
    return NextResponse.json({ error: message }, { status: isClientError ? 400 : 502 });
  }
}
