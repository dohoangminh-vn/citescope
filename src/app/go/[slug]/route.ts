import { NextResponse } from 'next/server';
import { getPartnerBySlug } from '@/data/partners';
import { recordPartnerClick } from '@/lib/db';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const partner = getPartnerBySlug(slug);

  if (!partner) {
    return NextResponse.redirect(new URL('/tools', request.url), { status: 302 });
  }

  const { searchParams } = new URL(request.url);
  const placement = searchParams.get('src') || 'direct';
  const sourceHost = searchParams.get('host') || 'none';

  try {
    await recordPartnerClick({
      partnerSlug: partner.slug,
      partnerName: partner.name,
      placement,
      sourceHost,
      referrer: request.headers.get('referer') ?? 'direct',
    });
  } catch {
    // Never block outbound affiliate redirect
  }

  const response = NextResponse.redirect(partner.affiliateUrl, { status: 302 });
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
