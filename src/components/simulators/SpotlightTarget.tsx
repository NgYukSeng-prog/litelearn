'use client';

import React from 'react';
import type { Locale } from '@/i18n/types';

export function SpotlightTarget({
  active,
  locale,
  badge,
  className = '',
  children,
}: {
  active: boolean;
  locale: Locale;
  badge?: { en: string; zh: string };
  className?: string;
  children: React.ReactNode;
}) {
  if (!active) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  const label = badge
    ? badge[locale]
    : locale === 'zh'
    ? '点这里'
    : 'Try this';

  return (
    <div
      className={`relative rounded-xl ring-2 ring-spark/85 ring-offset-2 ring-offset-surface shadow-md shadow-spark/15 transition-all ${className}`}
    >
      <span className="pointer-events-none absolute -top-2.5 right-2 z-20 inline-flex items-center gap-1 rounded-full bg-spark px-2 py-0.5 text-[10px] font-bold text-slate-950 shadow-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-950 animate-pulse" />
        <span>{label}</span>
      </span>
      {children}
    </div>
  );
}