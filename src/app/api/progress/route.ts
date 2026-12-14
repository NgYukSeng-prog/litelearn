import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { auth } from '@/auth';
import { ensureSchema, getDb, isDatabaseConfigured } from '@/db';
import { certificates, unitProgress, users } from '@/db/schema';
import {
  getDailyTutorLimit,
  getTutorUsageCount,
  resolveEffectiveTier,
} from '@/lib/entitlements';
import {
  computeTotalXp,
  mergeUnitProgressRecord,
  type UnitProgressRecord,
} from '@/lib/progress/guestStore';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      mode: 'offline',
      units: [],
      xpTotal: 0,
      effectiveTier: session.user.effectiveTier,
      tutorUsageToday: 0,
      tutorDailyLimit: getDailyTutorLimit(session.user.effectiveTier),
    });
  }

  const db = getDb()!;
  await ensureSchema();

  const [userRows, progressRows, certRows] = await Promise.all([
    db
      .select()
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1),
    db
      .select()
      .from(unitProgress)
      .where(eq(unitProgress.userId, session.user.id)),
    db
      .select()
      .from(certificates)
      .where(eq(certificates.userId, session.user.id))
      .limit(1),
  ]);

  const user = userRows[0];
  const effectiveTier = resolveEffectiveTier(user?.planTier, session.user.email);
  const tutorUsageToday = await getTutorUsageCount(session.user.id);

  return NextResponse.json({
    units: progressRows.map((row) => ({
      unitCode: row.unitCode,
      completedSteps: row.completedSteps,
      completedMissions: row.completedMissions,
      quizPassed: row.quizPassed,
      xpAwarded: row.xpAwarded,
      completedAt: row.completedAt?.toISOString() ?? null,
    })),
    xpTotal: user?.xpTotal ?? 0,
    streakDays: user?.streakDays ?? 0,
    preferredLocale: user?.preferredLocale ?? 'en',
    planTier: user?.planTier ?? 'free',
    effectiveTier,
    tutorUsageToday,
    tutorDailyLimit: getDailyTutorLimit(effectiveTier),
    certificateCode: certRows[0]?.certificateCode ?? null,
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured' },
      { status: 503 }
    );
  }

  let body: Partial<UnitProgressRecord>;
  try {
    body = (await req.json()) as Partial<UnitProgressRecord>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const unitCode = String(body.unitCode ?? '').trim();
  if (!unitCode) {
    return NextResponse.json({ error: 'unitCode is required' }, { status: 400 });
  }

  const db = getDb()!;
  await ensureSchema();

  const existing = await db
    .select()
    .from(unitProgress)
    .where(
      and(
        eq(unitProgress.userId, session.user.id),
        eq(unitProgress.unitCode, unitCode)
      )
    )
    .limit(1);

  const remoteRecord: UnitProgressRecord | null = existing[0]
    ? {
        unitCode: existing[0].unitCode,
        completedSteps: existing[0].completedSteps,
        completedMissions: existing[0].completedMissions,
        quizPassed: existing[0].quizPassed,
        xpAwarded: existing[0].xpAwarded,
        completedAt: existing[0].completedAt?.toISOString() ?? null,
      }
    : null;

  const merged = mergeUnitProgressRecord(
    {
      unitCode,
      completedSteps: Array.isArray(body.completedSteps) ? body.completedSteps : [],
      completedMissions: Array.isArray(body.completedMissions)
        ? body.completedMissions
        : [],
      quizPassed: Boolean(body.quizPassed),
      xpAwarded: Number(body.xpAwarded ?? 0),
      completedAt: body.completedAt ?? null,
    },
    remoteRecord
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
      unitCode,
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

  let certificateCode: string | null = null;
  if (unitCode === '6.3' && merged.quizPassed) {
    const existingCert = await db
      .select({ certificateCode: certificates.certificateCode })
      .from(certificates)
      .where(eq(certificates.userId, session.user.id))
      .limit(1);

    if (existingCert[0]) {
      certificateCode = existingCert[0].certificateCode;
    } else {
      certificateCode = `LL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      await db
        .insert(certificates)
        .values({
          userId: session.user.id,
          certificateCode,
          recipientName: session.user.name || session.user.email || 'LiteLearn Graduate',
        })
        .onConflictDoNothing({ target: certificates.userId });
    }
  }

  return NextResponse.json({
    ok: true,
    unit: merged,
    xpTotal,
    certificateCode,
  });
}