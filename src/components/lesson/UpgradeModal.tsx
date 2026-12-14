'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, Sparkles, X, Zap, Wrench } from 'lucide-react';
import type { RoadmapUnit } from '@/curriculum/roadmap';
import type { Locale } from '@/i18n/types';
import { isDevPlanSwitcherEnabled, type PlanTier } from '@/lib/entitlements';

export function UpgradeModal({
  unit,
  locale,
  onClose,
  onDevSwitchPlan,
}: {
  unit: RoadmapUnit | null;
  locale: Locale;
  onClose: () => void;
  onDevSwitchPlan?: (tier: PlanTier) => void;
}) {
  if (!unit) return null;
  const showDevSwitcher = isDevPlanSwitcherEnabled() && Boolean(onDevSwitchPlan);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-ink/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-spark/15 px-3 py-1 text-xs font-bold text-spark-ink">
            <Lock className="h-3.5 w-3.5" />
            <span>
              {locale === 'zh' ? 'Pro / 终身版进阶单元' : 'Pro / Lifetime Unit'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs font-semibold text-ink-secondary">
            Unit {unit.code} · {unit.estimatedMinutes} min
          </p>
          <h2
            id="upgrade-modal-title"
            className="text-xl font-bold text-ink leading-snug"
          >
            {unit.title[locale]}
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            {unit.summary[locale]}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-canvas p-3.5 flex items-center justify-between text-xs font-mono">
          <span className="text-ink-secondary">
            {locale === 'zh' ? '通关奖励' : 'Completion Reward'}
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-accent">
            <Zap className="h-3.5 w-3.5" />+{unit.xpReward} XP
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Link
            href="/pricing"
            onClick={onClose}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {locale === 'zh'
                ? '解锁全部 18 个实验室'
                : 'Unlock All 18 Labs'}
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-subtle px-4 py-2.5 text-sm font-semibold text-ink hover:bg-border/60 cursor-pointer"
          >
            {locale === 'zh' ? '先看免费试学' : 'Keep Exploring Free'}
          </button>
        </div>

        {showDevSwitcher && onDevSwitchPlan && (
          <div className="pt-3 border-t border-border space-y-2">
            <p className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-ink-secondary">
              <Wrench className="h-3 w-3" />
              <span>Dev Plan Switcher (Local Only)</span>
            </p>
            <div className="flex gap-2">
              {(['lifetime', 'pro'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    onDevSwitchPlan(tier);
                    onClose();
                  }}
                  className="flex-1 min-h-[38px] rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs font-mono font-semibold text-ink hover:border-accent cursor-pointer"
                >
                  Simulate {tier}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}