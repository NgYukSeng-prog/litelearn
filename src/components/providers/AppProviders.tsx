'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';
import { SessionProvider } from 'next-auth/react';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import { ThemeProvider } from './ThemeProvider';
import { GuestMergeSync } from './GuestMergeSync';
import {
  SessionAuthBridge,
  StaticAuthProvider,
} from './AuthStateContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const isStaticPreview = process.env.NEXT_PUBLIC_STATIC_PREVIEW === 'true';

  const core = (
    <ThemeProvider>
      <LocaleProvider>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LocaleProvider>
    </ThemeProvider>
  );

  if (isStaticPreview) {
    return <StaticAuthProvider>{core}</StaticAuthProvider>;
  }

  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <SessionAuthBridge>
        <GuestMergeSync />
        {core}
      </SessionAuthBridge>
    </SessionProvider>
  );
}