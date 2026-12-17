import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getStorageMode } from '@/lib/db';
import {
  checkAuditQuota,
  getActiveSession,
  LICENSE_COOKIE_NAME,
  validateAndActivateLicenseKey,
} from '@/lib/licensing';

const ActivateSchema = z.object({
  licenseKey: z.string().trim().min(8, 'Enter a valid license key').max(128),
});

export async function GET(request: Request) {
  const [session, quota, storageMode] = await Promise.all([
    getActiveSession(),
    checkAuditQuota(request),
    getStorageMode(),
  ]);

  return NextResponse.json(
    {
      plan: session.plan,
      maskedKey: session.maskedKey,
      customerEmail: session.customerEmail,
      quota,
      storageMode,
    },
    { status: 200 }
  );
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = ActivateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid license key.' },
      { status: 400 }
    );
  }

  const result = await validateAndActivateLicenseKey(parsed.data.licenseKey);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  const response = NextResponse.json(
    { ok: true, plan: result.plan, maskedKey: result.maskedKey },
    { status: 200 }
  );
  response.cookies.set(LICENSE_COOKIE_NAME, result.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 90,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true, plan: 'free' }, { status: 200 });
  response.cookies.set(LICENSE_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
