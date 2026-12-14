'use client';

import React from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { LiteLearnLogo } from '@/components/brand/LiteLearnLogo';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';

export function AppFooter() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2.5 max-w-md min-w-0">
            <Link href="/" className="inline-flex min-h-[44px] items-center">
              <LiteLearnLogo />
            </Link>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {t(UI_COPY.brand.tagline)}
            </p>
            <a
              href={`mailto:${UI_COPY.brand.supportEmail}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-accent transition-colors"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span>{UI_COPY.brand.supportEmail}</span>
            </a>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium text-ink-secondary"
          >
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center hover:text-ink transition-colors"
            >
              {t(UI_COPY.nav.about)}
            </Link>
            <Link
              href="/pricing"
              className="inline-flex min-h-[44px] items-center hover:text-ink transition-colors"
            >
              {t(UI_COPY.nav.pricing)}
            </Link>
            <Link
              href="/support"
              className="inline-flex min-h-[44px] items-center hover:text-ink transition-colors"
            >
              {t(UI_COPY.nav.support)}
            </Link>
            <Link
              href="/privacy"
              className="inline-flex min-h-[44px] items-center hover:text-ink transition-colors"
            >
              {t(UI_COPY.nav.privacy)}
            </Link>
            <Link
              href="/terms"
              className="inline-flex min-h-[44px] items-center hover:text-ink transition-colors"
            >
              {t(UI_COPY.nav.terms)}
            </Link>
          </nav>
        </div>

        <div className="mt-6 pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-ink-secondary">
          <p className="font-medium text-ink">
            {t(UI_COPY.brand.footerSignature)}
          </p>
          <p>© 2026 LiteWork Group. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}