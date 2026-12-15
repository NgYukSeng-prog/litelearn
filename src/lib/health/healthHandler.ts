import { NextResponse } from 'next/server';
import { ensureSchema, isDatabaseConfigured } from '@/db';

export async function GET(req?: Request) {
  // Touch request headers so Next.js treats /api/health as dynamic at runtime
  void req?.headers.get('accept');

  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  const googleAuthConfigured = Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim()
  );

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      database: 'guest_only' as const,
      geminiConfigured,
      googleAuthConfigured,
    });
  }

  try {
    const schemaReady = await ensureSchema();
    if (!schemaReady) {
      return NextResponse.json(
        {
          ok: false,
          database: 'guest_only' as const,
          geminiConfigured,
          googleAuthConfigured,
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      database: 'neondb' as const,
      geminiConfigured,
      googleAuthConfigured,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        database: 'neondb' as const,
        geminiConfigured,
        googleAuthConfigured,
      },
      { status: 503 }
    );
  }
}