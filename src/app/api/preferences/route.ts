import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { auth } from '@/auth';
import { ensureSchema, getDb, isDatabaseConfigured } from '@/db';
import { users } from '@/db/schema';
import { isLocale } from '@/i18n/types';

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, skipped: 'no-db' });
  }

  let body: { preferredLocale?: unknown; name?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const updates: { preferredLocale?: string; name?: string; updatedAt: Date } = {
    updatedAt: new Date(),
  };

  if (isLocale(body.preferredLocale)) {
    updates.preferredLocale = body.preferredLocale;
  }
  if (typeof body.name === 'string' && body.name.trim().length > 0) {
    updates.name = body.name.trim().slice(0, 80);
  }

  const db = getDb()!;
  await ensureSchema();
  await db.update(users).set(updates).where(eq(users.id, session.user.id));

  return NextResponse.json({ ok: true });
}