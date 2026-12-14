import { NextResponse } from 'next/server';
import { auth } from '@/auth';

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'Please sign in before purchasing a plan.' },
      { status: 401 }
    );
  }

  let body: { provider?: unknown; planTier?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const provider = body.provider === 'lemon_squeezy' ? 'lemon_squeezy' : 'stripe';
  const planTier = body.planTier === 'pro' ? 'pro' : 'lifetime';

  if (provider === 'stripe') {
    const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
    const priceId =
      planTier === 'pro'
        ? process.env.STRIPE_PRICE_ID_PRO?.trim()
        : process.env.STRIPE_PRICE_ID_LIFETIME?.trim();

    if (!stripeKey || !priceId) {
      return NextResponse.json(
        {
          error:
            'Stripe checkout is not configured yet. Set STRIPE_SECRET_KEY and price IDs in environment variables.',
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
    });

    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const stripeData = (await stripeRes.json()) as {
      url?: string;
      error?: { message?: string };
    };
    if (!stripeRes.ok || !stripeData.url) {
      return NextResponse.json(
        { error: stripeData.error?.message || 'Stripe checkout creation failed' },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: stripeData.url });
  }

  const lsKey = process.env.LEMON_SQUEEZY_API_KEY?.trim();
  const lsVariantUrl =
    planTier === 'pro'
      ? process.env.LEMON_SQUEEZY_CHECKOUT_URL_PRO?.trim()
      : process.env.LEMON_SQUEEZY_CHECKOUT_URL_LIFETIME?.trim();

  if (!lsKey || !lsVariantUrl) {
    return NextResponse.json(
      {
        error:
          'Lemon Squeezy checkout is not configured yet. Set LEMON_SQUEEZY_API_KEY and checkout URLs in environment variables.',
      },
      { status: 503 }
    );
  }

  const checkoutUrl = new URL(lsVariantUrl);
  checkoutUrl.searchParams.set('checkout[custom][user_id]', session.user.id);
  checkoutUrl.searchParams.set('checkout[custom][plan_tier]', planTier);
  if (session.user.email) {
    checkoutUrl.searchParams.set('checkout[email]', session.user.email);
  }

  return NextResponse.json({ url: checkoutUrl.toString() });
}