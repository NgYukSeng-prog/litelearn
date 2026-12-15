'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Clock, Lock, Sparkles, Zap } from 'lucide-react';
import {
  CURRICULUM_ROADMAP,
  type RoadmapModule,
  type RoadmapUnit,
} from '@/curriculum/roadmap';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';
import { useProgress } from '@/lib/progress/useProgress';
import {
  getUnitAccessBlockReason,
  type EffectiveTier,
} from '@/lib/entitlements';
import { LoginRequiredModal } from '@/components/lesson/LoginRequiredModal';

function UnitCardsGrid({
  mod,
  effectiveTier,
  isAuthenticated,
  onRequireLogin,
}: {
  mod: RoadmapModule;
  effectiveTier: EffectiveTier;
  isAuthenticated: boolean;
  onRequireLogin: (unit: RoadmapUnit) => void;
}) {
  const { locale, t } = useLocale();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {mod.units.map((unit) => {
        const blockReason = getUnitAccessBlockReason(
          unit.code,
          effectiveTier,
          isAuthenticated
        );
        const isFreeGuest = unit.access === 'free';
        const isAccountStarter = unit.access === 'account';

        const cardInner = (
          <>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-ink-secondary">
                  Unit {unit.code}
                </span>
                {isFreeGuest ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-spark/15 px-2.5 py-0.5 text-[11px] font-semibold text-spark-ink">
                    <Sparkles className="h-3 w-3 shrink-0" />
                    {t(UI_COPY.map.freeBadge)}
                  </span>
                ) : isAccountStarter && blockReason === 'login_required' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent/12 px-2.5 py-0.5 text-[11px] font-semibold text-accent border border-accent/25">
                    <Lock className="h-3 w-3 shrink-0" />
                    {locale === 'zh' ? '免费登录解锁' : 'Sign In Free'}
                  </span>
                ) : blockReason === null ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                    {locale === 'zh' ? '已解锁' : 'Unlocked'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary border border-border">
                    <Lock className="h-3 w-3 shrink-0" />
                    {t(UI_COPY.map.paidBadge)}
                  </span>
                )}
              </div>

              <h4 className="mt-2.5 text-base font-bold text-ink leading-snug">
                {t(unit.title)}
              </h4>
              <p className="mt-1.5 text-xs sm:text-sm text-ink-secondary leading-relaxed">
                {t(unit.summary)}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-mono text-ink-secondary">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {unit.estimatedMinutes} {t(UI_COPY.map.minUnit)}
              </span>
              <span className="inline-flex items-center gap-1 text-accent font-semibold">
                <Zap className="h-3.5 w-3.5" />+{unit.xpReward}{' '}
                {t(UI_COPY.map.xpLabel)}
              </span>
            </div>
          </>
        );

        if (blockReason === 'login_required') {
          return (
            <button
              key={unit.code}
              type="button"
              onClick={() => onRequireLogin(unit)}
              className="flex flex-col justify-between text-left rounded-xl border border-border bg-canvas p-4 min-w-0 hover:border-accent/50 transition-colors cursor-pointer"
            >
              {cardInner}
            </button>
          );
        }

        return (
          <Link
            key={unit.code}
            href={`/learn/${unit.moduleSlug}/${unit.slug}`}
            className="flex flex-col justify-between rounded-xl border border-border bg-canvas p-4 min-w-0 hover:border-accent/50 transition-colors"
          >
            {cardInner}
          </Link>
        );
      })}
    </div>
  );
}

export function TechWorldMap() {
  const { locale, t } = useLocale();
  const { effectiveTier, isAuthenticated } = useProgress();
  const [selectedSlug, setSelectedSlug] = useState<string>(
    CURRICULUM_ROADMAP[0].slug
  );
  const [loginGateUnit, setLoginGateUnit] = useState<RoadmapUnit | null>(null);

  const selectedModule =
    CURRICULUM_ROADMAP.find((m) => m.slug === selectedSlug) ??
    CURRICULUM_ROADMAP[0];

  return (
    <section
      id="tech-map"
      className="py-14 sm:py-16 lg:py-20 border-b border-border bg-canvas"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
        <div className="max-w-2xl">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
            {t(UI_COPY.map.eyebrow)}
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            {t(UI_COPY.map.title)}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-secondary leading-relaxed">
            {t(UI_COPY.map.subtitle)}
          </p>
        </div>

        <div className="mt-7 space-y-3 md:hidden">
          {CURRICULUM_ROADMAP.map((mod) => {
            const isOpen = mod.slug === selectedModule.slug;
            const starterCount = mod.units.filter(
              (u) => u.access === 'free' || u.access === 'account'
            ).length;

            return (
              <div
                key={mod.slug}
                className={`rounded-2xl border transition-colors overflow-hidden ${
                  isOpen
                    ? 'border-accent bg-surface shadow-sm'
                    : 'border-border bg-surface/90'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedSlug(mod.slug)}
                  aria-expanded={isOpen}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 p-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-mono font-bold shrink-0 ${
                        isOpen
                          ? 'bg-accent text-white'
                          : 'bg-subtle text-ink-secondary'
                      }`}
                    >
                      L{mod.level}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-ink leading-snug">
                        {t(mod.title)}
                      </p>
                      <p className="mt-0.5 text-[11px] font-mono text-ink-secondary">
                        {mod.estimatedMinutes} {t(UI_COPY.map.minUnit)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {starterCount > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-spark/15 px-2 py-0.5 text-[11px] font-semibold text-spark-ink">
                        <Sparkles className="h-3 w-3" />
                        {starterCount}
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-subtle px-2 py-0.5 text-[11px] text-ink-secondary border border-border">
                        <Lock className="h-3 w-3" />
                      </span>
                    )}
                    <ChevronDown
                      className={`h-4 w-4 text-ink-secondary transition-transform ${
                        isOpen ? 'rotate-180 text-accent' : ''
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-border p-4 space-y-4">
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      {t(mod.subtitle)}
                    </p>
                    <UnitCardsGrid
                      mod={mod}
                      effectiveTier={effectiveTier}
                      isAuthenticated={isAuthenticated}
                      onRequireLogin={setLoginGateUnit}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="hidden md:block">
          <div className="mt-8 grid grid-cols-3 lg:grid-cols-6 gap-3">
            {CURRICULUM_ROADMAP.map((mod) => {
              const isSelected = mod.slug === selectedModule.slug;
              const starterCount = mod.units.filter(
                (u) => u.access === 'free' || u.access === 'account'
              ).length;

              return (
                <button
                  key={mod.slug}
                  type="button"
                  onClick={() => setSelectedSlug(mod.slug)}
                  aria-pressed={isSelected}
                  className={`group relative flex min-h-[108px] flex-col items-start justify-between text-left rounded-2xl border p-4 transition-all cursor-pointer min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isSelected
                      ? 'border-accent bg-surface shadow-md shadow-accent/10 ring-1 ring-accent/30'
                      : 'border-border bg-surface/80 hover:border-accent/40 hover:bg-surface'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-mono font-bold ${
                        isSelected
                          ? 'bg-accent text-white'
                          : 'bg-subtle text-ink-secondary group-hover:text-ink'
                      }`}
                    >
                      L{mod.level}
                    </span>
                    {starterCount > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-spark/15 px-2 py-0.5 text-[10px] font-semibold text-spark-ink">
                        <Sparkles className="h-2.5 w-2.5" />
                        {starterCount}
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-subtle px-2 py-0.5 text-[10px] font-semibold text-ink-secondary">
                        <Lock className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>

                  <div className="mt-3 min-w-0 w-full">
                    <span className="block text-xs font-semibold text-ink line-clamp-2 leading-snug">
                      {t(mod.title)}
                    </span>
                    <span className="mt-1 block text-[11px] font-mono text-ink-secondary">
                      {mod.estimatedMinutes} {t(UI_COPY.map.minUnit)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-surface p-6 lg:p-7 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-border">
              <div className="min-w-0">
                <span className="inline-flex items-center rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  {t(selectedModule.levelBadge)}
                </span>
                <h3 className="mt-2 text-xl lg:text-2xl font-bold text-ink">
                  {t(selectedModule.title)}
                </h3>
                <p className="mt-1 text-sm text-ink-secondary max-w-2xl">
                  {t(selectedModule.subtitle)}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0 text-xs font-mono text-ink-secondary">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-subtle px-3 py-1.5 border border-border">
                  <Clock className="h-3.5 w-3.5 text-accent" />
                  {selectedModule.estimatedMinutes} {t(UI_COPY.map.minUnit)}
                </span>
              </div>
            </div>

            <p className="mt-5 mb-3 text-xs font-mono font-semibold uppercase tracking-wider text-ink-secondary">
              {t(UI_COPY.map.unitsLabel)}
            </p>

            <UnitCardsGrid
              mod={selectedModule}
              effectiveTier={effectiveTier}
              isAuthenticated={isAuthenticated}
              onRequireLogin={setLoginGateUnit}
            />

            <p className="mt-4 text-xs text-ink-secondary">
              {t(UI_COPY.map.previewHint)}
            </p>
          </div>
        </div>
      </div>

      <LoginRequiredModal
        target={loginGateUnit}
        locale={locale}
        onClose={() => setLoginGateUnit(null)}
      />
    </section>
  );
}