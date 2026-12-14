import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { ensureSchema, getDb, isDatabaseConfigured } from '@/db';
import { certificates } from '@/db/schema';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code')?.trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: 'code is required' }, { status: 400 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ found: false, mode: 'offline' });
  }

  const db = getDb()!;
  await ensureSchema();
  const rows = await db
    .select()
    .from(certificates)
    .where(eq(certificates.certificateCode, code))
    .limit(1);

  if (!rows[0]) {
    return NextResponse.json({ found: false }, { status: 404 });
  }

  return NextResponse.json({
    found: true,
    certificateCode: rows[0].certificateCode,
    recipientName: rows[0].recipientName,
    issuedAt: rows[0].issuedAt.toISOString(),
  });
}