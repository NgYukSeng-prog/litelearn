import { and, eq } from 'drizzle-orm';
import { ensureSchema, getDb, getSqlClient } from '@/db';
import { tutorUsageDaily } from '@/db/schema';
import { ACCOUNT_STARTER_CODES, GUEST_FREE_CODES } from '@/curriculum/roadmap';
import { isOwnerEmail } from '@/lib/auth/password';

export type PlanTier = 'free' | 'lifetime' | 'pro';
export type EffectiveTier = PlanTier | 'owner_testing';

export const TUTOR_DAILY_LIMITS: Record<EffectiveTier, number> = {
  free: 5,
  lifetime: 40,
  pro: 100,
  owner_testing: 250,
};

export function normalizePlanTier(value: unknown): PlanTier {
  if (value === 'lifetime' || value === 'pro') return value;
  return 'free';
}

export function resolveEffectiveTier(
  planTier: unknown,
  email?: string | null
): EffectiveTier {
  if (isOwnerEmail(email)) return 'owner_testing';
  return normalizePlanTier(planTier);
}

export function getDailyTutorLimit(tier: EffectiveTier): number {
  return TUTOR_DAILY_LIMITS[tier];
}

export type UnitAccessBlockReason = 'login_required' | 'upgrade_required' | null;

export function canAccessUnit(
  unitCode: string,
  tier: EffectiveTier,
  isAuthenticated = true
): boolean {
  if (GUEST_FREE_CODES.has(unitCode)) return true;
  if (!isAuthenticated) return false;
  if (ACCOUNT_STARTER_CODES.has(unitCode)) return true;
  return tier !== 'free';
}

export function getUnitAccessBlockReason(
  unitCode: string,
  tier: EffectiveTier,
  isAuthenticated: boolean
): UnitAccessBlockReason {
  if (canAccessUnit(unitCode, tier, isAuthenticated)) return null;
  if (!isAuthenticated) return 'login_required';
  return 'upgrade_required';
}

export function isDevPlanSwitcherEnabled(): boolean {
  return process.env.NODE_ENV !== 'production';
}

export function getUtcDateKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export interface QuotaCheckResult {
  allowed: boolean;
  used: number;
  limit: number;
}

/**
 * Atomically checks and increments daily tutor usage in NeonDB before calling Gemini.
 */
export async function consumeTutorQuota(
  userId: string,
  tier: EffectiveTier,
  usageDate = getUtcDateKey()
): Promise<QuotaCheckResult> {
  const limit = getDailyTutorLimit(tier);
  const sql = getSqlClient();
  if (!sql) {
    throw new Error('DATABASE_URL is required for authenticated AI Tutor quota tracking.');
  }

  await ensureSchema();

  const rows = await sql`
    INSERT INTO tutor_usage_daily (user_id, usage_date, count, updated_at)
    VALUES (${userId}, ${usageDate}, 1, NOW())
    ON CONFLICT (user_id, usage_date)
    DO UPDATE SET
      count = tutor_usage_daily.count + 1,
      updated_at = NOW()
    WHERE tutor_usage_daily.count < ${limit}
    RETURNING count;
  `;

  if (rows.length === 0) {
    const existing = await getTutorUsageCount(userId, usageDate);
    return { allowed: false, used: existing, limit };
  }

  const used = Number(rows[0]?.count ?? 1);
  return { allowed: true, used, limit };
}

/**
 * Rolls back one consumed tutor credit if the upstream Gemini request fails.
 */
export async function refundTutorQuota(
  userId: string,
  usageDate = getUtcDateKey()
): Promise<void> {
  const sql = getSqlClient();
  if (!sql) return;
  await sql`
    UPDATE tutor_usage_daily
    SET count = GREATEST(0, count - 1), updated_at = NOW()
    WHERE user_id = ${userId} AND usage_date = ${usageDate};
  `;
}

export async function getTutorUsageCount(
  userId: string,
  usageDate = getUtcDateKey()
): Promise<number> {
  const db = getDb();
  if (!db) return 0;
  await ensureSchema();
  const rows = await db
    .select({ count: tutorUsageDaily.count })
    .from(tutorUsageDaily)
    .where(
      and(
        eq(tutorUsageDaily.userId, userId),
        eq(tutorUsageDaily.usageDate, usageDate)
      )
    )
    .limit(1);
  return rows[0]?.count ?? 0;
}