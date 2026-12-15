import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { resolveCouponDiscount } from './coupons';

const PLAN_BASE_CENTS = {
  lifetime: 4900,
  pro: 1200,
} as const;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      {
        code: 'UNAUTHENTICATED',
        error: 'Please sign in before upgrading your plan.',
      },
      { status: 401 }
    );
  }

  let body: { provider?: unknown; planTier?: unknown; couponCode?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { code: 'INVALID_JSON', error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const provider =
    body.provider === 'lemon_squeezy' ? 'lemon_squeezy' : 'stripe';
  const planTier = body.planTier === 'pro' ? 'pro' : 'lifetime';
  const coupon = resolveCouponDiscount(
    body.couponCode,
    PLAN_BASE_CENTS[planTier]
  );

  if (
    typeof body.couponCode === 'string' &&
    body.couponCode.trim().length > 0 &&
    !coupon.valid
  ) {
    return NextResponse.json(
      {
        code: 'INVALID_COUPON',
        error: 'Promo code is not recognized. Try LAUNCH20 or leave blank.',
      },
      { status: 400 }
    );
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  const lsKey = process.env.LEMON_SQUEEZY_API_KEY?.trim();

  if (provider === 'stripe' && stripeKey) {
    const priceId =
      planTier === 'pro'
        ? process.env.STRIPE_PRICE_ID_PRO?.trim()
        : process.env.STRIPE_PRICE_ID_LIFETIME?.trim();

    if (!priceId) {
      return NextResponse.json(
        {
          code: 'PAYMENTS_NOT_CONFIGURED',
          error:
            'Payments opening soon — try Unit 1.1 Free Trial now (or sign in free for 7 starter labs) or contact group.litework@gmail.com for early access.',
        },
        { status: 503 }
      );
    }

    const origin = req.headers.get('origin') || 'http://localhost:3000';
    const params = new URLSearchParams({
      mode: planTier === 'pro' ? 'subscription' : 'payment',
      'line_items[0][price]': priceId,
      'line_items[0][quantity]': '1',
      success_url: `${origin}/settings?checkout=success`,
      cancel_url: `${origin}/pricing?checkout=canceled`,
      customer_email: session.user.email ?? '',
      'metadata[userId]': session.user.id,
      'metadata[planTier]': planTier,
      allow_promotion_codes: 'true',
    });

    if (coupon.valid) {
      params.set('metadata[couponCode]', coupon.normalizedCode);
      const stripeCouponEnv =
        process.env[`STRIPE_COUPON_${coupon.normalizedCode}`]?.trim();
      if (stripeCouponEnv) {
        params.delete('allow_promotion_codes');
        params.set('discounts[0][coupon]', stripeCouponEnv);
      }
    }

    const stripeRes = await fetch(
      'https://api.stripe.com/v1/checkout/sessions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      }
    );

    const stripeData = (await stripeRes.json()) as {
      url?: string;
      error?: { message?: string };
    };
    if (!stripeRes.ok || !stripeData.url) {
      return NextResponse.json(
        {
          code: 'CHECKOUT_UPSTREAM_ERROR',
          error: stripeData.error?.message || 'Stripe checkout creation failed.',
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      url: stripeData.url,
      provider: 'stripe',
      couponApplied: coupon.valid ? coupon.normalizedCode : null,
      finalCents: coupon.finalCents,
    });
  }

  const lsVariantUrl =
    planTier === 'pro'
      ? process.env.LEMON_SQUEEZY_CHECKOUT_URL_PRO?.trim()
      : process.env.LEMON_SQUEEZY_CHECKOUT_URL_LIFETIME?.trim();

  if (lsKey && lsVariantUrl) {
    const checkoutUrl = new URL(lsVariantUrl);
    checkoutUrl.searchParams.set('checkout[custom][user_id]', session.user.id);
    checkoutUrl.searchParams.set('checkout[custom][plan_tier]', planTier);
    if (session.user.email) {
      checkoutUrl.searchParams.set('checkout[email]', session.user.email);
    }
    if (coupon.valid) {
      checkoutUrl.searchParams.set('checkout[discount_code]', coupon.normalizedCode);
      checkoutUrl.searchParams.set('checkout[custom][coupon_code]', coupon.normalizedCode);
    }
    return NextResponse.json({
      url: checkoutUrl.toString(),
      provider: 'lemon_squeezy',
      couponApplied: coupon.valid ? coupon.normalizedCode : null,
      finalCents: coupon.finalCents,
    });
  }

  return NextResponse.json(
    {
      code: 'PAYMENTS_NOT_CONFIGURED',
      error:
        'Payments opening soon — try Unit 1.1 Free Trial now (or sign in free for 7 starter labs) or contact group.litework@gmail.com for early access.',
    },
    { status: 503 }
  );
}