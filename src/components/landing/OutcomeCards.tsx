'use client';

import React from 'react';
import { Briefcase, Code2, Compass, Check } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';

const ROLE_ICONS = [Briefcase, Code2, Compass];

export function OutcomeCards() {
  const { t } = useLocale();

  return (
    <section className="py-14 sm:py-16 lg:py-20 border-b border-border bg-canvas">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
        <div className="max-w-2xl">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
            {t(UI_COPY.outcomes.eyebrow)}
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            {t(UI_COPY.outcomes.title)}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {UI_COPY.outcomes.cards.map((card, idx) => {
            const Icon = ROLE_ICONS[idx] ?? Compass;
            const spanThirdOnTablet =
              idx === 2 ? 'md:col-span-2 lg:col-span-1' : '';
            return (
              <div
                key={idx}
                className={`flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-xs min-w-0 ${spanThirdOnTablet}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent shrink-0">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider text-ink-secondary">
                    {t(card.role)}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-ink leading-snug">
                  {t(card.headline)}
                </h3>

                <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
                  {card.points.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2 min-w-0">
                      <Check className="h-4 w-4 text-success-ink shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{t(pt)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}