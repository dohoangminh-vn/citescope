import { NextResponse } from 'next/server';
import { deleteAuditById, listAuditSummaries } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limitParam = Number.parseInt(searchParams.get('limit') ?? '40', 10);
    const limit = Number.isNaN(limitParam) ? 40 : Math.max(1, Math.min(100, limitParam));
    const audits = await listAuditSummaries(limit);
    return NextResponse.json({ audits }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load audit history.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id')?.trim();
    if (!id) {
      return NextResponse.json({ error: 'Missing audit id.' }, { status: 400 });
    }
    const deleted = await deleteAuditById(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Audit not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete audit.' },
      { status: 500 }
    );
  }
}
