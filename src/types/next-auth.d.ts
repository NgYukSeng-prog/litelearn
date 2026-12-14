import type { DefaultSession } from 'next-auth';
import type { Locale } from '@/i18n/types';
import type { EffectiveTier, PlanTier } from '@/lib/entitlements';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      planTier: PlanTier;
      effectiveTier: EffectiveTier;
      preferredLocale: Locale;
    } & DefaultSession['user'];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    userId?: string;
    planTier?: PlanTier;
    effectiveTier?: EffectiveTier;
    preferredLocale?: Locale;
  }
}