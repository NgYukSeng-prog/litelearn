import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { ensureSchema, getDb, isDatabaseConfigured } from '@/db';
import { users } from '@/db/schema';
import { hashPassword } from '@/lib/auth/password';
import { isLocale } from '@/i18n/types';

export async function POST(req: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: 'Database is not configured yet. Continue in Guest Mode or set DATABASE_URL.',
      },
      { status: 503 }
    );
  }

  let body: {
    email?: unknown;
    password?: unknown;
    name?: unknown;
    preferredLocale?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const email = String(body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');
  const name = String(body.name ?? '').trim();
  const preferredLocale = isLocale(body.preferredLocale)
    ? body.preferredLocale
    : 'en';

  if (!email || !email.includes('@')) {
    return NextResponse.json(
      { error: 'Please enter a valid email address.' },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: 'Password must be at least 8 characters.' },
      { status: 400 }
    );
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: 'Database unavailable' },
      { status: 503 }
    );
  }
  await ensureSchema();

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    return NextResponse.json(
      { error: 'An account with this email already exists.' },
      { status: 409 }
    );
  }

  const id = crypto.randomUUID();
  const displayName = name || email.split('@')[0];

  await db.insert(users).values({
    id,
    email,
    name: displayName,
    passwordHash: hashPassword(password),
    provider: 'credentials',
    preferredLocale,
    planTier: 'free',
  });

  return NextResponse.json(
    { ok: true, user: { id, email, name: displayName, preferredLocale } },
    { status: 201 }
  );
}