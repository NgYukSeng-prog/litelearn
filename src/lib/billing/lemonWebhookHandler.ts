import { NextResponse } from 'next/server';
import {
  recordPaidOrderAndUpgrade,
  verifyLemonSqueezySignature,
} from '@/lib/billing/providers';

export async function POST(req: Request) {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: 'LEMON_SQUEEZY_WEBHOOK_SECRET not configured' },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const sig = req.headers.get('x-signature');
  if (!verifyLemonSqueezySignature(rawBody, sig, secret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  let payload: {
    meta?: {
      event_name?: string;
      custom_data?: { user_id?: string; plan_tier?: string };
    };
    data?: {
      id?: string;
      attributes?: { total?: number; currency?: string };
    };
  };

  try {
    payload = JSON.parse(rawBody) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  let applied = false;
  if (payload.meta?.event_name === 'order_created') {
    const userId = payload.meta.custom_data?.user_id;
    const planTier =
      payload.meta.custom_data?.plan_tier === 'pro' ? 'pro' : 'lifetime';
    const orderId = payload.data?.id;
    if (userId && orderId) {
      const result = await recordPaidOrderAndUpgrade({
        userId,
        provider: 'lemon_squeezy',
        providerOrderId: String(orderId),
        planTier,
        amountCents: Number(
          payload.data?.attributes?.total ?? (planTier === 'pro' ? 1200 : 4900)
        ),
        currency: payload.data?.attributes?.currency ?? 'USD',
      });
      applied = result.applied;
    }
  }

  return NextResponse.json({ received: true, applied });
}