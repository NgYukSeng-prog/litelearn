import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { auth, signOut } from '@/auth';
import { ensureSchema, getDb, isDatabaseConfigured } from '@/db';
import { certificates, unitProgress, users } from '@/db/schema';
import { isAvatarAnimationStyle, normalizeAvatarAnimation } from '@/lib/avatar/animations';
import {
  getDailyTutorLimit,
  getTutorUsageCount,
  resolveEffectiveTier,
} from '@/lib/entitlements';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'UNAUTHENTICATED', message: 'Authentication required.' },
      { status: 401 }
    );
  }

  const fallbackTier = resolveEffectiveTier(
    session.user.planTier,
    session.user.email
  );
  const fallbackLimit = getDailyTutorLimit(fallbackTier);

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      profile: {
        id: session.user.id,
        email: session.user.email ?? '',
        name: session.user.name ?? 'Learner',
        image: session.user.image ?? null,
        provider: 'credentials',
        preferredLocale: session.user.preferredLocale ?? 'en',
        avatarAnimation: normalizeAvatarAnimation(session.user.avatarAnimation),
        planTier: session.user.planTier ?? 'free',
        effectiveTier: fallbackTier,
        xpTotal: 0,
        streakDays: 0,
      },
      usage: {
        used: 0,
        limit: fallbackLimit,
        remaining: fallbackLimit,
      },
      certificate: null,
      completedUnits: 0,
    });
  }

  await ensureSchema();
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: 'DATABASE_UNAVAILABLE', message: 'Database client unavailable.' },
      { status: 503 }
    );
  }

  const [userRow] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      image: users.image,
      provider: users.provider,
      preferredLocale: users.preferredLocale,
      avatarAnimation: users.avatarAnimation,
      planTier: users.planTier,
      xpTotal: users.xpTotal,
      streakDays: users.streakDays,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!userRow) {
    return NextResponse.json(
      { error: 'NOT_FOUND', message: 'Account not found.' },
      { status: 404 }
    );
  }

  const effectiveTier = resolveEffectiveTier(userRow.planTier, userRow.email);
  const limit = getDailyTutorLimit(effectiveTier);
  const used = await getTutorUsageCount(userRow.id);

  const [certRow] = await db
    .select({
      certificateCode: certificates.certificateCode,
      recipientName: certificates.recipientName,
      issuedAt: certificates.issuedAt,
    })
    .from(certificates)
    .where(eq(certificates.userId, userRow.id))
    .limit(1);

  const progressRows = await db
    .select({
      unitCode: unitProgress.unitCode,
      completedAt: unitProgress.completedAt,
    })
    .from(unitProgress)
    .where(eq(unitProgress.userId, userRow.id));

  const completedUnits = progressRows.filter((row) => row.completedAt !== null).length;

  return NextResponse.json({
    profile: {
      ...userRow,
      effectiveTier,
    },
    usage: {
      used,
      limit,
      remaining: Math.max(0, limit - used),
    },
    certificate: certRow ?? null,
    completedUnits,
  });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'UNAUTHENTICATED', message: 'Authentication required.' },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'INVALID_INPUT', message: 'Malformed JSON body.' },
      { status: 400 }
    );
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      { error: 'INVALID_INPUT', message: 'Invalid JSON payload.' },
      { status: 400 }
    );
  }

  const record = body as Record<string, unknown>;
  const updates: Partial<{
    name: string;
    preferredLocale: string;
    avatarAnimation: string;
    updatedAt: Date;
  }> = {};

  if (typeof record.name === 'string') {
    const trimmed = record.name.trim();
    if (trimmed.length < 1 || trimmed.length > 80) {
      return NextResponse.json(
        { error: 'INVALID_NAME', message: 'Display name must be between 1 and 80 characters.' },
        { status: 400 }
      );
    }
    updates.name = trimmed;
  }

  if (record.preferredLocale !== undefined) {
    if (record.preferredLocale !== 'en' && record.preferredLocale !== 'zh') {
      return NextResponse.json(
        { error: 'INVALID_LOCALE', message: 'Locale must be "en" or "zh".' },
        { status: 400 }
      );
    }
    updates.preferredLocale = record.preferredLocale;
  }

  if (record.avatarAnimation !== undefined) {
    if (!isAvatarAnimationStyle(record.avatarAnimation)) {
      return NextResponse.json(
        { error: 'INVALID_AVATAR_ANIMATION', message: 'Unsupported avatar animation style.' },
        { status: 400 }
      );
    }
    updates.avatarAnimation = record.avatarAnimation;
  }

  if (!updates.name && !updates.preferredLocale && !updates.avatarAnimation) {
    return NextResponse.json(
      { error: 'NO_CHANGES', message: 'Provide a name, preferredLocale, or avatarAnimation to update.' },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'DATABASE_UNAVAILABLE', message: 'Database is not configured.' },
      { status: 503 }
    );
  }

  await ensureSchema();
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: 'DATABASE_UNAVAILABLE', message: 'Database client unavailable.' },
      { status: 503 }
    );
  }

  updates.updatedAt = new Date();

  const [updated] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, session.user.id))
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      preferredLocale: users.preferredLocale,
      avatarAnimation: users.avatarAnimation,
      planTier: users.planTier,
    });

  if (!updated) {
    return NextResponse.json(
      { error: 'NOT_FOUND', message: 'Account not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    profile: updated,
  });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'UNAUTHENTICATED', message: 'Authentication required.' },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'INVALID_INPUT', message: 'Confirmation payload required.' },
      { status: 400 }
    );
  }

  const confirm =
    body && typeof body === 'object'
      ? (body as Record<string, unknown>).confirm
      : undefined;

  if (confirm !== 'DELETE') {
    return NextResponse.json(
      {
        error: 'CONFIRMATION_REQUIRED',
        message: 'Confirmation token "DELETE" is required to delete your account.',
      },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'DATABASE_UNAVAILABLE', message: 'Database is not configured.' },
      { status: 503 }
    );
  }

  await ensureSchema();
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: 'DATABASE_UNAVAILABLE', message: 'Database client unavailable.' },
      { status: 503 }
    );
  }

  const deletedRows = await db
    .delete(users)
    .where(eq(users.id, session.user.id))
    .returning({ id: users.id });

  if (deletedRows.length === 0) {
    return NextResponse.json(
      { error: 'NOT_FOUND', message: 'Account not found.' },
      { status: 404 }
    );
  }

  try {
    await signOut({ redirect: false });
  } catch {
    // Ignore cookie header clearing errors in non-cookie test contexts
  }

  return NextResponse.json({
    deleted: true,
    userId: session.user.id,
  });
}