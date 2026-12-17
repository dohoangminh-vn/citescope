import { NextResponse } from 'next/server';
import { getPartnerClickAnalytics } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const analytics = await getPartnerClickAnalytics();
    return NextResponse.json(analytics, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load partner click analytics.' },
      { status: 500 }
    );
  }
}
