'use client';

import React from 'react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';

export default function PrivacyPage() {
  const { t } = useLocale();
  const copy = UI_COPY.pages.privacy;

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8 space-y-8">
      <header className="space-y-3 border-b border-border pb-6">
        <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
          {t(copy.eyebrow)}
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          {t(copy.title)}
        </h1>
        <p className="text-xs font-mono text-ink-secondary">{t(copy.updated)}</p>
      </header>

      <div className="space-y-6">
        {copy.sections.map((sec, idx) => (
          <section
            key={idx}
            className="rounded-2xl border border-border bg-surface p-5 sm:p-6 space-y-2"
          >
            <h2 className="text-base sm:text-lg font-bold text-ink">
              {t(sec.heading)}
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {t(sec.body)}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}