'use client';

import React from 'react';
import { LifeBuoy, Mail } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';

export default function SupportPage() {
  const { t } = useLocale();
  const copy = UI_COPY.pages.support;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] space-y-10">
      <header className="space-y-3 max-w-2xl">
        <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
          {t(copy.eyebrow)}
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          {t(copy.title)}
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
          {t(copy.lead)}
        </p>
      </header>

      <div className="rounded-2xl border border-accent/30 bg-surface p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-3.5 min-w-0">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent shrink-0">
            <LifeBuoy className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-ink">
              {t(copy.emailCardTitle)}
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              {t(copy.emailCardBody)}
            </p>
          </div>
        </div>
        <a
          href={`mailto:${UI_COPY.brand.supportEmail}`}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors shrink-0"
        >
          <Mail className="h-4 w-4 shrink-0" />
          <span>{UI_COPY.brand.supportEmail}</span>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {copy.topics.map((topic, idx) => (
          <div
            key={idx}
            className={`rounded-2xl border border-border bg-surface p-5 space-y-2 min-w-0 ${
              idx === 2 ? 'md:col-span-2 lg:col-span-1' : ''
            }`}
          >
            <h3 className="text-base font-bold text-ink">{t(topic.title)}</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {t(topic.body)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}