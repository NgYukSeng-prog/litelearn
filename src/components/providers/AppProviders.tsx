'use client';

import React from 'react';
import { SessionProvider } from 'next-auth/react';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import { ThemeProvider } from './ThemeProvider';
import { GuestMergeSync } from './GuestMergeSync';
import { MotionPrefProvider } from './MotionPrefProvider';
import { AvatarPrefProvider } from './AvatarPrefProvider';
import {
  SessionAuthBridge,
  StaticAuthProvider,
} from './AuthStateContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const isStaticPreview = process.env.NEXT_PUBLIC_STATIC_PREVIEW === 'true';

  const core = (
    <ThemeProvider>
      <LocaleProvider>
        <MotionPrefProvider><AvatarPrefProvider>{children}</AvatarPrefProvider></MotionPrefProvider>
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