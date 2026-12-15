import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from './schema';

export type AppDb = NeonHttpDatabase<typeof schema>;

let cachedDb: AppDb | null = null;
let cachedSql: NeonQueryFunction<false, false> | null = null;
let schemaInitialized = false;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getSqlClient(): NeonQueryFunction<false, false> | null {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;
  if (!cachedSql) {
    cachedSql = neon(url);
  }
  return cachedSql;
}

export function getDb(): AppDb | null {
  const sql = getSqlClient();
  if (!sql) return null;
  if (!cachedDb) {
    cachedDb = drizzle(sql, { schema });
  }
  return cachedDb;
}

export async function ensureSchema(): Promise<boolean> {
  const sql = getSqlClient();
  if (!sql) return false;
  if (schemaInitialized) return true;

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      image TEXT,
      password_hash TEXT,
      provider TEXT NOT NULL DEFAULT 'credentials',
      preferred_locale TEXT NOT NULL DEFAULT 'en',
      avatar_animation TEXT NOT NULL DEFAULT 'none',
      plan_tier TEXT NOT NULL DEFAULT 'free',
      xp_total INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS unit_progress (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      unit_code TEXT NOT NULL,
      completed_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
      completed_missions JSONB NOT NULL DEFAULT '[]'::jsonb,
      quiz_passed BOOLEAN NOT NULL DEFAULT FALSE,
      xp_awarded INTEGER NOT NULL DEFAULT 0,
      completed_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS unit_progress_user_unit_idx
    ON unit_progress (user_id, unit_code);
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tutor_usage_daily (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      usage_date TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS tutor_usage_user_date_idx
    ON tutor_usage_daily (user_id, usage_date);
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      provider TEXT NOT NULL,
      provider_order_id TEXT NOT NULL UNIQUE,
      plan_tier TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL DEFAULT 'paid',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS certificates (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      certificate_code TEXT NOT NULL UNIQUE,
      recipient_name TEXT NOT NULL,
      issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_animation TEXT NOT NULL DEFAULT 'none';`;

  schemaInitialized = true;
  return true;
}