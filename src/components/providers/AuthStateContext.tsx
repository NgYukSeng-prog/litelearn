'use client';

import React, { createContext, useContext } from 'react';
import { signOut, useSession } from 'next-auth/react';
import type { Locale } from '@/i18n/types';
import type { EffectiveTier, PlanTier } from '@/lib/entitlements';
import type { AvatarAnimationStyle } from '@/lib/avatar/animations';

export interface AuthUserSummary {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  planTier: PlanTier;
  effectiveTier: EffectiveTier;
  preferredLocale: Locale;
  avatarAnimation?: AvatarAnimationStyle;
}

export interface AuthStateValue {
  status: 'loading' | 'authenticated' | 'unauthenticated';
  user: AuthUserSummary | null;
  isStaticPreview: boolean;
  logout: () => Promise<void>;
}

const DEFAULT_AUTH_STATE: AuthStateValue = {
  status: 'unauthenticated',
  user: null,
  isStaticPreview: false,
  logout: async () => {},
};

const AuthStateContext = createContext<AuthStateValue>(DEFAULT_AUTH_STATE);

export function SessionAuthBridge({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status, data } = useSession();
  const user: AuthUserSummary | null =
    status === 'authenticated' && data?.user
      ? {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          image: data.user.image,
          planTier: data.user.planTier,
          effectiveTier: data.user.effectiveTier,
          preferredLocale: data.user.preferredLocale,
          avatarAnimation: data.user.avatarAnimation,
        }
      : null;

  return (
    <AuthStateContext.Provider
      value={{
        status,
        user,
        isStaticPreview: false,
        logout: async () => {
          await signOut({ callbackUrl: '/' });
        },
      }}
    >
      {children}
    </AuthStateContext.Provider>
  );
}

export function StaticAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthStateContext.Provider
      value={{
        status: 'unauthenticated',
        user: null,
        isStaticPreview: true,
        logout: async () => {},
      }}
    >
      {children}
    </AuthStateContext.Provider>
  );
}

export function useAuthState(): AuthStateValue {
  return useContext(AuthStateContext);
}