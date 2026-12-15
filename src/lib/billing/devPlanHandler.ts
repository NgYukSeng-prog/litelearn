import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { auth } from '@/auth';
import { ensureSchema, getDb, isDatabaseConfigured } from '@/db';
import { users } from '@/db/schema';
import { isDevPlanSwitcherEnabled, normalizePlanTier } from '@/lib/entitlements';

export async function POST(req: Request) {
  if (!isDevPlanSwitcherEnabled()) {
    return NextResponse.json(
      { error: 'Dev Plan Switcher is disabled in production.' },
      { status: 403 }
    );
  }

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { planTier?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const planTier = normalizePlanTier(body.planTier);
  if (isDatabaseConfigured()) {
    const db = getDb()!;
    await ensureSchema();
    await db
      .update(users)
      .set({ planTier, updatedAt: new Date() })
      .where(eq(users.id, session.user.id));
  }

  return NextResponse.json({ ok: true, planTier });
}