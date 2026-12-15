'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Layers, Mail, Sparkles } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';
import { FaqAccordion } from '@/components/landing/FaqAccordion';

export default function AboutPage() {
  const { t } = useLocale();
  const copy = UI_COPY.pages.about;

  return (
    <div className="flex flex-col">
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:py-16 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] space-y-12">
        <header className="space-y-4 max-w-3xl">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
            {t(copy.eyebrow)}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            {t(copy.title)}
          </h1>
          <p className="text-base sm:text-lg text-ink-secondary leading-relaxed">
            {t(copy.lead)}
          </p>
        </header>

        <section className="space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-ink">
            {t(copy.philosophyTitle)}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {copy.philosophyCards.map((card, idx) => (
              <div
                key={idx}
                className={`rounded-2xl border border-border bg-surface p-5 shadow-xs space-y-2 min-w-0 ${
                  idx === 2 ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <h3 className="text-base font-bold text-ink">{t(card.title)}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {t(card.body)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* LiteWork Group Studio Card */}
        <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-5">
            <div className="space-y-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-spark-ink">
                <Sparkles className="h-3.5 w-3.5" />
                LiteWork Group
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">
                {t(copy.studioTitle)}
              </h2>
            </div>
            <a
              href={`mailto:${UI_COPY.brand.supportEmail}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-subtle px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:border-accent transition-colors shrink-0"
            >
              <Mail className="h-4 w-4 text-accent shrink-0" />
              <span>{UI_COPY.brand.supportEmail}</span>
            </a>
          </div>

          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            {t(copy.studioBody)}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {copy.studioProducts.map((prod) => (
              <div
                key={prod.name}
                className="rounded-xl border border-border bg-canvas p-4 flex items-start gap-3 min-w-0"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent shrink-0">
                  <Layers className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-ink">{prod.name}</h3>
                  <p className="mt-1 text-xs sm:text-sm text-ink-secondary leading-relaxed">
                    {t(prod.desc)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/learn"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
            >
              <span>{t(UI_COPY.hero.ctaPrimary)}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-subtle transition-colors"
            >
              <span>{t(UI_COPY.nav.contact)}</span>
            </Link>
          </div>
        </section>
      </div>

      {/* Frequently Asked Questions */}
      <div className="border-t border-border">
        <FaqAccordion />
      </div>
    </div>
  );
}