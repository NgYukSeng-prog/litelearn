import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { auth } from '@/auth';
import { ensureSchema, getDb, isDatabaseConfigured } from '@/db';
import { unitProgress, users } from '@/db/schema';
import {
  computeTotalXp,
  mergeUnitProgressRecord,
  type UnitProgressRecord,
} from '@/lib/progress/guestStore';

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, mergedCount: 0, skipped: 'no-db' });
  }

  let body: { units?: Record<string, UnitProgressRecord> };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const incomingUnits = Object.values(body.units ?? {});
  if (incomingUnits.length === 0) {
    return NextResponse.json({ ok: true, mergedCount: 0 });
  }

  const db = getDb()!;
  await ensureSchema();

  const existingRows = await db
    .select()
    .from(unitProgress)
    .where(eq(unitProgress.userId, session.user.id));

  const remoteByCode = new Map(existingRows.map((r) => [r.unitCode, r]));

  for (const localUnit of incomingUnits) {
    if (!localUnit?.unitCode) continue;
    const remote = remoteByCode.get(localUnit.unitCode);
    const merged = mergeUnitProgressRecord(
      localUnit,
      remote
        ? {
            unitCode: remote.unitCode,
            completedSteps: remote.completedSteps,
            completedMissions: remote.completedMissions,
            quizPassed: remote.quizPassed,
            xpAwarded: remote.xpAwarded,
            completedAt: remote.completedAt?.toISOString() ?? null,
          }
        : null
    );

    const completedDate = merged.completedAt
      ? new Date(merged.completedAt)
      : merged.quizPassed
      ? new Date()
      : null;

    await db
      .insert(unitProgress)
      .values({
        userId: session.user.id,
        unitCode: merged.unitCode,
        completedSteps: merged.completedSteps,
        completedMissions: merged.completedMissions,
        quizPassed: merged.quizPassed,
        xpAwarded: merged.xpAwarded,
        completedAt: completedDate,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [unitProgress.userId, unitProgress.unitCode],
        set: {
          completedSteps: merged.completedSteps,
          completedMissions: merged.completedMissions,
          quizPassed: merged.quizPassed,
          xpAwarded: merged.xpAwarded,
          completedAt: completedDate,
          updatedAt: new Date(),
        },
      });
  }

  const allUnits = await db
    .select()
    .from(unitProgress)
    .where(eq(unitProgress.userId, session.user.id));

  const xpTotal = computeTotalXp(
    allUnits.map((r) => ({
      unitCode: r.unitCode,
      completedSteps: r.completedSteps,
      completedMissions: r.completedMissions,
      quizPassed: r.quizPassed,
      xpAwarded: r.xpAwarded,
    }))
  );

  await db
    .update(users)
    .set({ xpTotal, updatedAt: new Date() })
    .where(eq(users.id, session.user.id));

  return NextResponse.json({
    ok: true,
    mergedCount: incomingUnits.length,
    xpTotal,
  });
}