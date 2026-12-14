import { NextResponse } from 'next/server';
import { isGoogleAuthConfigured } from '@/auth';
import { isDatabaseConfigured } from '@/db';

export async function GET() {
  return NextResponse.json({
    dbConfigured: isDatabaseConfigured(),
    googleEnabled: isGoogleAuthConfigured(),
  });
}