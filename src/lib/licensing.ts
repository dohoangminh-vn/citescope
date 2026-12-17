import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import {
  findLicenseByKey,
  getDailyAuditCount,
  incrementDailyAuditCount,
  upsertLicense,
  type PlanTier,
} from '@/lib/db';

export const LICENSE_COOKIE_NAME = 'citescope_session';

export interface ActiveSession {
  plan: PlanTier;
  maskedKey: string | null;
  customerEmail: string | null;
}

export interface QuotaStatus {
  allowed: boolean;
  plan: PlanTier;
  used: number;
  limit: number | null; // null = unlimited
  remaining: number | null;
}

function getSigningSecret(): string {
  return (
    process.env.CITESCOPE_SESSION_SECRET ||
    process.env.BILLING_WEBHOOK_SECRET ||
    'citescope-local-dev-signing-secret-change-in-prod'
  );
}

export function generateLicenseKey(plan: 'growth' | 'agency'): string {
  const prefix = plan === 'agency' ? 'CS-AGY' : 'CS-PRO';
  const rand = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `${prefix}-${rand.slice(0, 4)}-${rand.slice(4, 8)}-${rand.slice(8, 12)}`;
}

export function maskLicenseKey(key: string): string {
  if (key.length <= 10) return '••••••';
  return `${key.slice(0, 6)}••••${key.slice(-4)}`;
}

export function signLicenseToken(licenseKey: string): string {
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(licenseKey, 'utf8')
    .digest('hex')
    .slice(0, 32);
  return `${licenseKey}.${sig}`;
}

export function verifyLicenseToken(token: string): string | null {
  const idx = token.lastIndexOf('.');
  if (idx <= 0) return null;
  const key = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto
    .createHmac('sha256', getSigningSecret())
    .update(key, 'utf8')
    .digest('hex')
    .slice(0, 32);
  if (sig.length !== expected.length) return null;
  try {
    const ok = crypto.timingSafeEqual(Buffer.from(sig, 'utf8'), Buffer.from(expected, 'utf8'));
    return ok ? key : null;
  } catch {
    return null;
  }
}

export function hashClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const realIp = request.headers.get('x-real-ip') || '';
  const ip = forwarded.split(',')[0]?.trim() || realIp.trim() || '127.0.0.1';
  return crypto
    .createHash('sha256')
    .update(`${ip}:${getSigningSecret()}`)
    .digest('hex')
    .slice(0, 24);
}

export function getFreeDailyLimit(): number {
  const parsed = Number.parseInt(process.env.CITESCOPE_FREE_DAILY_LIMIT || '5', 10);
  if (Number.isNaN(parsed) || parsed < 1) return 5;
  return parsed;
}

export function getUtcDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getActiveSession(): Promise<ActiveSession> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(LICENSE_COOKIE_NAME)?.value;
    if (!rawToken) {
      return { plan: 'free', maskedKey: null, customerEmail: null };
    }
    const licenseKey = verifyLicenseToken(rawToken);
    if (!licenseKey) {
      return { plan: 'free', maskedKey: null, customerEmail: null };
    }
    const record = await findLicenseByKey(licenseKey);
    if (!record || record.status !== 'active') {
      return { plan: 'free', maskedKey: null, customerEmail: null };
    }
    return {
      plan: record.plan,
      maskedKey: maskLicenseKey(record.licenseKey),
      customerEmail: record.customerEmail || null,
    };
  } catch {
    return { plan: 'free', maskedKey: null, customerEmail: null };
  }
}

export async function validateAndActivateLicenseKey(
  rawKey: string
): Promise<{ ok: true; plan: PlanTier; maskedKey: string; token: string } | { ok: false; error: string }> {
  const cleaned = rawKey.trim();
  if (cleaned.length < 8) {
    return { ok: false, error: 'License key format is invalid.' };
  }

  // 1. Check local/Turso database first (provisioned by webhook or CLI)
  const existing = await findLicenseByKey(cleaned);
  if (existing) {
    if (existing.status !== 'active') {
      return { ok: false, error: 'This license key has been cancelled or revoked.' };
    }
    return {
      ok: true,
      plan: existing.plan,
      maskedKey: maskLicenseKey(existing.licenseKey),
      token: signLicenseToken(existing.licenseKey),
    };
  }

  // 2. Optional live Lemon Squeezy License API validation (for self-serve checkout keys)
  if (process.env.LEMONSQUEEZY_ENABLE_REMOTE_VALIDATE === 'true') {
    try {
      const lsRes = await fetch('https://api.lemonsqueezy.com/v1/licenses/validate', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({ license_key: cleaned }),
      });

      if (lsRes.ok) {
        const data = (await lsRes.json()) as {
          valid?: boolean;
          meta?: { variant_name?: string; product_name?: string; customer_email?: string };
        };
        if (data.valid) {
          const variantText = `${data.meta?.product_name ?? ''} ${data.meta?.variant_name ?? ''}`.toLowerCase();
          const plan: PlanTier = variantText.includes('agency') ? 'agency' : 'growth';
          await upsertLicense({
            licenseKey: cleaned,
            plan,
            status: 'active',
            customerEmail: data.meta?.customer_email ?? 'lemonsqueezy-customer',
            provider: 'lemonsqueezy',
          });
          return {
            ok: true,
            plan,
            maskedKey: maskLicenseKey(cleaned),
            token: signLicenseToken(cleaned),
          };
        }
      }
    } catch {
      return { ok: false, error: 'Could not reach Lemon Squeezy license verification server.' };
    }
  }

  return {
    ok: false,
    error: 'License key not found. Verify the key from your Lemon Squeezy receipt email.',
  };
}

export async function checkAuditQuota(request: Request): Promise<QuotaStatus> {
  // Default to 100% Free Unlimited mode for maximum global viral & affiliate pull.
  // Set CITESCOPE_ENFORCE_QUOTA=true in env vars if you ever re-enable daily free caps.
  if (process.env.CITESCOPE_ENFORCE_QUOTA !== 'true') {
    return { allowed: true, plan: 'free', used: 0, limit: null, remaining: null };
  }

  const session = await getActiveSession();
  if (session.plan === 'growth' || session.plan === 'agency') {
    return { allowed: true, plan: session.plan, used: 0, limit: null, remaining: null };
  }

  const limit = getFreeDailyLimit();
  const ipHash = hashClientIp(request);
  const dayKey = getUtcDayKey();
  const used = await getDailyAuditCount(ipHash, dayKey);
  const remaining = Math.max(0, limit - used);

  return {
    allowed: used < limit,
    plan: 'free',
    used,
    limit,
    remaining,
  };
}

export async function consumeAuditQuota(request: Request): Promise<QuotaStatus> {
  if (process.env.CITESCOPE_ENFORCE_QUOTA !== 'true') {
    return { allowed: true, plan: 'free', used: 0, limit: null, remaining: null };
  }

  const session = await getActiveSession();
  if (session.plan === 'growth' || session.plan === 'agency') {
    return { allowed: true, plan: session.plan, used: 0, limit: null, remaining: null };
  }
  const limit = getFreeDailyLimit();
  const ipHash = hashClientIp(request);
  const dayKey = getUtcDayKey();
  const used = await incrementDailyAuditCount(ipHash, dayKey);
  return {
    allowed: used <= limit,
    plan: 'free',
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}
