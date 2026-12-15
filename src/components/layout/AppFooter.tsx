'use client';

import React from 'react';
import Link from 'next/link';
import { ExternalLink, Mail } from 'lucide-react';
import { LiteLearnLogo } from '@/components/brand/LiteLearnLogo';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';

const LITEWORK_URL =
  process.env.NEXT_PUBLIC_LITEWORK_URL?.trim() ||
  'https://github.com/NgYukSeng-prog';
const LITESPEND_URL = 'https://ngyukseng-prog.github.io/litespend/';

export function AppFooter() {
  const { locale, t } = useLocale();

  return (
    <footer className="border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-2.5 min-w-0">
            <Link href="/" className="inline-flex min-h-[44px] items-center">
              <LiteLearnLogo />
            </Link>
            <p className="text-sm text-ink-secondary leading-relaxed max-w-sm">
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

          {/* LiteLearn Pages */}
          <div className="md:col-span-4 space-y-2 min-w-0">
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-ink-secondary">
              LiteLearn
            </p>
            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm font-medium text-ink-secondary"
            >
              <Link
                href="/about"
                className="inline-flex min-h-[40px] items-center hover:text-ink transition-colors"
              >
                {t(UI_COPY.nav.about)}
              </Link>
              <Link
                href="/pricing"
                className="inline-flex min-h-[40px] items-center hover:text-ink transition-colors"
              >
                {t(UI_COPY.nav.pricing)}
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-[40px] items-center hover:text-ink transition-colors"
              >
                {t(UI_COPY.nav.contact)}
              </Link>
              <Link
                href="/support"
                className="inline-flex min-h-[40px] items-center hover:text-ink transition-colors"
              >
                {t(UI_COPY.nav.support)}
              </Link>
              <Link
                href="/privacy"
                className="inline-flex min-h-[40px] items-center hover:text-ink transition-colors"
              >
                {t(UI_COPY.nav.privacy)}
              </Link>
              <Link
                href="/terms"
                className="inline-flex min-h-[40px] items-center hover:text-ink transition-colors"
              >
                {t(UI_COPY.nav.terms)}
              </Link>
            </nav>
          </div>

          {/* Ecosystem Links */}
          <div className="md:col-span-3 space-y-2 min-w-0">
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-ink-secondary">
              {locale === 'zh' ? '探索 LiteWork 生态' : 'Explore LiteWork Group'}
            </p>
            <div className="flex flex-col gap-1 text-sm font-medium text-ink-secondary">
              <a
                href={LITEWORK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 hover:text-accent transition-colors"
              >
                <span>LiteWork</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
              <a
                href={LITESPEND_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 hover:text-accent transition-colors"
              >
                <span>
                  {locale === 'zh'
                    ? 'LiteSpend（AI 语音记账）'
                    : 'LiteSpend (AI Voice Budget)'}
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>
          </div>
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