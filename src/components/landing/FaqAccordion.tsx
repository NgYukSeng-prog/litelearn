'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';

export function FaqAccordion() {
  const { t } = useLocale();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-14 sm:py-16 lg:py-20 bg-canvas">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
        <div className="text-center">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
            {t(UI_COPY.faq.eyebrow)}
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            {t(UI_COPY.faq.title)}
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {UI_COPY.faq.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-surface overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left font-semibold text-ink hover:bg-subtle/60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent"
                >
                  <span className="text-sm sm:text-base min-w-0 flex-1">
                    {t(item.q)}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-ink-secondary shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-border px-5 py-4 text-sm text-ink-secondary leading-relaxed">
                    {t(item.a)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}