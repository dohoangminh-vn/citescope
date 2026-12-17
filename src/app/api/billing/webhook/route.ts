import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { recordBillingEvent, upsertLicense, type PlanTier } from '@/lib/db';
import { generateLicenseKey } from '@/lib/licensing';

function verifyHmacSignature(payload: string, signature: string, secret: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('hex');
  const provided = signature.replace(/^sha256=/, '').trim();
  if (expected.length !== provided.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(provided, 'hex'));
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const secret = process.env.BILLING_WEBHOOK_SECRET || '';
    const signature =
      request.headers.get('x-signature') ||
      request.headers.get('x-citescope-signature') ||
      '';

    if (secret) {
      if (!signature || !verifyHmacSignature(rawBody, signature, secret)) {
        return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
      }
    }

    const payload = JSON.parse(rawBody) as {
      id?: string;
      provider?: string;
      event?: string;
      type?: string;
      meta?: { event_name?: string; custom_data?: { license_key?: string } };
      data?: {
        id?: string;
        attributes?: {
          user_email?: string;
          customer_email?: string;
          variant_name?: string;
          product_name?: string;
          status?: string;
          key?: string;
          first_order_item?: { product_name?: string; variant_name?: string };
        };
      };
    };

    const eventId = payload.id || payload.data?.id || crypto.randomUUID();
    const provider = payload.provider || (payload.meta?.event_name ? 'lemonsqueezy' : 'stripe');
    const eventType = payload.meta?.event_name || payload.type || payload.event || 'unknown';

    await recordBillingEvent(eventId, provider, eventType, payload);

    // Auto-provision or revoke license keys on Lemon Squeezy lifecycle events
    const attrs = payload.data?.attributes;
    const productDescriptor = [
      attrs?.product_name,
      attrs?.variant_name,
      attrs?.first_order_item?.product_name,
      attrs?.first_order_item?.variant_name,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const plan: PlanTier = productDescriptor.includes('agency') ? 'agency' : 'growth';
    const customerEmail = attrs?.user_email || attrs?.customer_email || 'customer@citescope.app';
    let provisionedKey: string | null = null;

    if (
      eventType === 'order_created' ||
      eventType === 'subscription_created' ||
      eventType === 'license_key_created' ||
      (eventType === 'subscription_updated' && attrs?.status === 'active')
    ) {
      const key =
        attrs?.key ||
        payload.meta?.custom_data?.license_key ||
        generateLicenseKey(plan === 'agency' ? 'agency' : 'growth');
      await upsertLicense({
        licenseKey: key,
        plan,
        status: 'active',
        customerEmail,
        provider,
      });
      provisionedKey = key;
    } else if (
      eventType === 'subscription_cancelled' ||
      eventType === 'subscription_expired' ||
      eventType === 'order_refunded'
    ) {
      const existingKey = attrs?.key || payload.meta?.custom_data?.license_key;
      if (existingKey) {
        await upsertLicense({
          licenseKey: existingKey,
          plan,
          status: 'revoked',
          customerEmail,
          provider,
        });
      }
    }

    return NextResponse.json(
      { received: true, eventId, provider, eventType, provisionedKey },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ error: 'Malformed webhook payload.' }, { status: 400 });
  }
}
