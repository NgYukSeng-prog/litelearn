'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import { ThemeProvider } from './ThemeProvider';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LocaleProvider>
    </ThemeProvider>
  );
}