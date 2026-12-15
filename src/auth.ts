import crypto from 'node:crypto';
import NextAuth, { type NextAuthConfig } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import { eq } from 'drizzle-orm';
import { ensureSchema, getDb, isDatabaseConfigured } from '@/db';
import { users } from '@/db/schema';
import { verifyPassword } from '@/lib/auth/password';
import {
  normalizePlanTier,
  resolveEffectiveTier,
  type EffectiveTier,
  type PlanTier,
} from '@/lib/entitlements';
import { isLocale, type Locale } from '@/i18n/types';
import { normalizeAvatarAnimation } from '@/lib/avatar/animations';

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim()
  );
}

const providers: NextAuthConfig['providers'] = [
  Credentials({
    name: 'Email and Password',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      if (!isDatabaseConfigured()) return null;
      const email = String(credentials?.email ?? '').trim().toLowerCase();
      const password = String(credentials?.password ?? '');
      if (!email || !password) return null;

      const db = getDb();
      if (!db) return null;
      await ensureSchema();

      const rows = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      const user = rows[0];
      if (!user || !user.passwordHash) return null;
      if (!verifyPassword(password, user.passwordHash)) return null;

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image ?? undefined,
      };
    },
  }),
];

if (isGoogleAuthConfigured()) {
  providers.unshift(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    })
  );
}

const authSecret =
  process.env.AUTH_SECRET?.trim() ||
  (process.env.NODE_ENV !== 'production'
    ? 'litelearn-local-dev-secret-only'
    : undefined);

export const authConfig: NextAuthConfig = {
  secret: authSecret,
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google' && user.email && isDatabaseConfigured()) {
        const db = getDb();
        if (db) {
          await ensureSchema();
          const email = user.email.trim().toLowerCase();
          const existing = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

          if (existing.length === 0) {
            await db.insert(users).values({
              id: crypto.randomUUID(),
              email,
              name: user.name?.trim() || email.split('@')[0],
              image: user.image ?? null,
              provider: 'google',
              preferredLocale: 'en',
              planTier: 'free',
            });
          }
        }
      }
      return true;
    },
    async jwt({ token, user, trigger }) {
      const email = (user?.email ?? token.email ?? '').toLowerCase();
      if (email && isDatabaseConfigured() && (user || trigger === 'update')) {
        const db = getDb();
        if (db) {
          await ensureSchema();
          const rows = await db
            .select({
              id: users.id,
              name: users.name,
              planTier: users.planTier,
              preferredLocale: users.preferredLocale,
              avatarAnimation: users.avatarAnimation,
            })
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

          if (rows[0]) {
            token.userId = rows[0].id;
            token.name = rows[0].name;
            token.planTier = normalizePlanTier(rows[0].planTier);
            token.avatarAnimation = normalizeAvatarAnimation(rows[0].avatarAnimation);
            token.preferredLocale = isLocale(rows[0].preferredLocale)
              ? rows[0].preferredLocale
              : 'en';
          }
        }
      }

      if (!token.userId && user?.id) {
        token.userId = user.id;
      }

      const planTier = normalizePlanTier(token.planTier);
      token.planTier = planTier;
      token.effectiveTier = resolveEffectiveTier(planTier, email);
      token.avatarAnimation = normalizeAvatarAnimation(token.avatarAnimation);
      if (!isLocale(token.preferredLocale)) {
        token.preferredLocale = 'en';
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.userId ?? token.sub ?? '');
        session.user.planTier = normalizePlanTier(token.planTier) as PlanTier;
        session.user.effectiveTier = resolveEffectiveTier(
          token.planTier,
          session.user.email
        ) as EffectiveTier;
        session.user.avatarAnimation = normalizeAvatarAnimation(token.avatarAnimation);
        session.user.preferredLocale = (
          isLocale(token.preferredLocale) ? token.preferredLocale : 'en'
        ) as Locale;
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);