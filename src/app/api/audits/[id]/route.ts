import { NextResponse } from 'next/server';
import { getAuditReportById } from '@/lib/db';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const report = await getAuditReportById(id);
    if (!report) {
      return NextResponse.json({ error: 'Audit report not found.' }, { status: 404 });
    }
    return NextResponse.json(report, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to read audit report.' },
      { status: 500 }
    );
  }
}
