'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';
import { HeroMcpSandbox } from '@/components/landing/HeroMcpSandbox';
import { TechWorldMap } from '@/components/landing/TechWorldMap';

export default function HomePage() {
  const { locale, t } = useLocale();

  return (
    <div className="flex flex-col min-w-0">
      {/* 1. Crisp Hero Section (Above the Fold) */}
      <section className="relative border-b border-border bg-canvas studio-grid overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 lg:py-22 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-spark/35 bg-spark/10 px-3.5 py-1.5 text-xs font-semibold text-ink">
                <Sparkles className="h-3.5 w-3.5 text-spark-ink shrink-0" />
                <span>{t(UI_COPY.hero.badge)}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-ink leading-[1.16]">
                <span>{t(UI_COPY.hero.headlinePrefix)}</span>
                <span className="text-accent">
                  {t(UI_COPY.hero.headlineAccent)}
                </span>
                <span>{t(UI_COPY.hero.headlineSuffix)}</span>
              </h1>

              <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
                {t(UI_COPY.hero.subheadline)}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/learn/llms-101/tokenizer-context"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-accent-hover transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {t(UI_COPY.hero.ctaPrimary)}
                </Link>
                <Link
                  href="/#tech-map"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-sm sm:text-base font-semibold text-ink hover:bg-subtle transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Compass className="h-4 w-4 text-accent shrink-0" />
                  <span>{t(UI_COPY.hero.ctaSecondary)}</span>
                </Link>
              </div>

              <p className="text-xs font-medium text-ink-secondary leading-relaxed">
                {t(UI_COPY.hero.guestNote)}
              </p>
            </div>

            {/* Live Hero Mini-Sandbox */}
            <div className="lg:col-span-6 min-w-0">
              <HeroMcpSandbox />
            </div>
          </div>
        </div>
      </section>

      {/* Compact Metrics Strip */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {UI_COPY.metrics.map((metric, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-canvas px-3.5 py-3.5 sm:px-4 min-w-0"
              >
                <p className="text-base sm:text-xl font-extrabold tracking-tight text-ink">
                  {t(metric.value)}
                </p>
                <p className="mt-0.5 text-xs sm:text-sm text-ink-secondary leading-snug">
                  {t(metric.label)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Interactive Tech World Map */}
      <TechWorldMap />

      {/* 3. Lightweight Final CTA Banner */}
      <section className="py-14 sm:py-18 lg:py-20 bg-surface">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
          <div className="rounded-3xl border border-border bg-canvas p-7 sm:p-10 text-center shadow-xs space-y-5">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
              {locale === 'zh' ? '3 分钟上手你的第一个实验' : 'HANDS-ON IN 3 MINUTES'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              {locale === 'zh'
                ? '别只看视频听概念——现在就亲手拆解大模型。'
                : 'Ready to see how AI actually works under the hood?'}
            </h2>
            <p className="mx-auto max-w-xl text-sm sm:text-base text-ink-secondary leading-relaxed">
              {locale === 'zh'
                ? '从第 1.1 单元中英文 Token 拆分实验开始，无需登录即可直接上手；随时查看完整学习路线图探索全部 6 大关卡。'
                : 'Start Unit 1.1 right now with no sign-in required, or open the Learning Map to preview all 6 progressive levels.'}
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
              <Link
                href="/learn/llms-101/tokenizer-context"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-accent px-6 py-3 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-accent-hover transition-colors"
              >
                {t(UI_COPY.hero.ctaPrimary)}
              </Link>
              <Link
                href="/learn"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-border bg-surface px-6 py-3 text-sm sm:text-base font-semibold text-ink hover:bg-subtle transition-colors"
              >
                <span>{t(UI_COPY.nav.learningMap)}</span>
                <ArrowRight className="h-4 w-4 text-accent" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}