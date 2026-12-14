'use client';

import React from 'react';
import Link from 'next/link';
import { Check, Sparkles } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';

export function PricingSection({ id = 'pricing' }: { id?: string }) {
  const { t } = useLocale();

  return (
    <section
      id={id}
      className="py-14 sm:py-16 lg:py-20 border-b border-border bg-surface"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
        <div className="max-w-2xl">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
            {t(UI_COPY.pricing.eyebrow)}
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            {t(UI_COPY.pricing.title)}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-secondary leading-relaxed">
            {t(UI_COPY.pricing.subtitle)}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {UI_COPY.pricing.tiers.map((tier, idx) => {
            const highlighted = 'highlighted' in tier && tier.highlighted;
            const spanThirdOnTablet =
              idx === 2 ? 'md:col-span-2 lg:col-span-1' : '';
            return (
              <div
                key={tier.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-6 sm:p-7 min-w-0 ${spanThirdOnTablet} ${
                  highlighted
                    ? 'border-accent bg-canvas shadow-lg shadow-accent/10 ring-1 ring-accent/30'
                    : 'border-border bg-canvas'
                }`}
              >
                {highlighted && (
                  <span className="absolute -top-3 right-6 inline-flex items-center gap-1 rounded-full bg-spark px-3 py-0.5 text-xs font-bold text-slate-950 shadow-xs">
                    <Sparkles className="h-3 w-3" />
                    {t(UI_COPY.pricing.popularBadge)}
                  </span>
                )}

                <div>
                  <h3 className="text-lg font-bold text-ink">{t(tier.name)}</h3>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
                      {t(tier.price)}
                    </span>
                    <span className="text-sm font-medium text-ink-secondary">
                      {t(tier.cadence)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
                    {t(tier.description)}
                  </p>

                  <ul className="mt-6 space-y-3 text-sm text-ink">
                    {tier.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5 min-w-0">
                        <Check className="h-4 w-4 text-success-ink shrink-0 mt-0.5" />
                        <span className="leading-snug">{t(feat)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Link
                    href={tier.id === 'free' ? '/#tech-map' : '/pricing'}
                    className={`flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      highlighted
                        ? 'bg-accent text-white hover:bg-accent-hover'
                        : 'border border-border bg-surface text-ink hover:bg-subtle'
                    }`}
                  >
                    {t(tier.cta)}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-xs text-ink-secondary">
          {t(UI_COPY.pricing.billingNote)}
        </p>
      </div>
    </section>
  );
}