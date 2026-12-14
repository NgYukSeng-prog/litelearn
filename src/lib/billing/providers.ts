import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { ensureSchema, getDb } from '@/db';
import { orders, users } from '@/db/schema';
import type { PlanTier } from '@/lib/entitlements';

export type BillingProvider = 'stripe' | 'lemon_squeezy';

export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  toleranceSeconds = 300
): boolean {
  if (!signatureHeader || !secret) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(',').map((kv) => {
      const [k, v] = kv.split('=');
      return [k?.trim(), v?.trim()];
    })
  );
  const timestamp = Number(parts.t);
  const signature = parts.v1;
  if (!timestamp || !signature || Number.isNaN(timestamp)) return false;

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) return false;

  const payload = `${timestamp}.${rawBody}`;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf = Buffer.from(signature, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyLemonSqueezySignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader || !secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf = Buffer.from(signatureHeader.trim(), 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export interface PaidOrderInput {
  userId: string;
  provider: BillingProvider;
  providerOrderId: string;
  planTier: Extract<PlanTier, 'lifetime' | 'pro'>;
  amountCents: number;
  currency?: string;
}

export async function recordPaidOrderAndUpgrade(
  input: PaidOrderInput
): Promise<{ applied: boolean }> {
  const db = getDb();
  if (!db) {
    throw new Error('DATABASE_URL is not configured');
  }
  await ensureSchema();

  const inserted = await db
    .insert(orders)
    .values({
      userId: input.userId,
      provider: input.provider,
      providerOrderId: input.providerOrderId,
      planTier: input.planTier,
      amountCents: input.amountCents,
      currency: (input.currency ?? 'USD').toUpperCase(),
      status: 'paid',
    })
    .onConflictDoNothing({ target: orders.providerOrderId })
    .returning({ id: orders.id });

  if (inserted.length === 0) {
    return { applied: false };
  }

  await db
    .update(users)
    .set({
      planTier: input.planTier,
      updatedAt: new Date(),
    })
    .where(eq(users.id, input.userId));

  return { applied: true };
}