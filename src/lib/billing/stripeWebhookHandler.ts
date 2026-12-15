import { NextResponse } from 'next/server';
import {
  recordPaidOrderAndUpgrade,
  verifyStripeWebhookSignature,
} from '@/lib/billing/providers';

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: 'STRIPE_WEBHOOK_SECRET not configured' },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const sig = req.headers.get('stripe-signature');
  if (!verifyStripeWebhookSignature(rawBody, sig, secret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  let event: {
    type?: string;
    data?: {
      object?: {
        id?: string;
        amount_total?: number;
        currency?: string;
        metadata?: { userId?: string; planTier?: string };
      };
    };
  };

  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  let applied = false;
  if (event.type === 'checkout.session.completed') {
    const obj = event.data?.object;
    const userId = obj?.metadata?.userId;
    const planTier = obj?.metadata?.planTier === 'pro' ? 'pro' : 'lifetime';
    if (userId && obj?.id) {
      const result = await recordPaidOrderAndUpgrade({
        userId,
        provider: 'stripe',
        providerOrderId: obj.id,
        planTier,
        amountCents: Number(obj.amount_total ?? (planTier === 'pro' ? 1200 : 4900)),
        currency: obj.currency ?? 'USD',
      });
      applied = result.applied;
    }
  }

  return NextResponse.json({ received: true, applied });
}