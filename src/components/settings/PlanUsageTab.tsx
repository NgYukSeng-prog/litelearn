'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import type { Locale } from '@/curriculum/types';
import {
  TUTOR_DAILY_LIMITS,
  type EffectiveTier,
  type PlanTier,
} from '@/lib/entitlements';

interface PlanUsageTabProps {
  locale: Locale;
  effectiveTier: EffectiveTier;
  planLabel: string;
  usage: { used: number; limit: number; remaining: number };
  devSwitcherVisible: boolean;
  onSetDevPlanTier: (tier: PlanTier) => Promise<void>;
}

export function PlanUsageTab({
  locale,
  effectiveTier,
  planLabel,
  usage,
  devSwitcherVisible,
  onSetDevPlanTier,
}: PlanUsageTabProps) {
  const quotaPct =
    usage.limit > 0 ? Math.min(100, Math.round((usage.used / usage.limit) * 100)) : 0;

  const tiers = [
    {
      tier: 'free' as const,
      name: { en: 'Free Explorer', zh: '免费体验版' },
      price: { en: '$0', zh: '免费' },
      units: {
        en: 'Unit 1.1 Free Trial · 7 Starter Units After Sign-In',
        zh: '1.1 免登录试学 · 登录后畅学 7 个入门实验',
      },
      limit: TUTOR_DAILY_LIMITS.free,
    },
    {
      tier: 'lifetime' as const,
      name: { en: 'Lifetime Builder', zh: '终身建造者版' },
      price: { en: '$49 once', zh: '一次性 $49' },
      units: { en: 'All 18 Units + Certificate', zh: '全部 18 单元 + 证书' },
      limit: TUTOR_DAILY_LIMITS.lifetime,
    },
    {
      tier: 'pro' as const,
      name: { en: 'Pro Monthly', zh: 'Pro 月度专业版' },
      price: { en: '$12 / mo', zh: '$12 / 月' },
      units: { en: 'All 18 Units + Priority', zh: '全部 18 单元 + 高配额' },
      limit: TUTOR_DAILY_LIMITS.pro,
    },
  ];

  return (
    <div className="w-full space-y-6">
      <section className="w-full rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-ink-secondary">
                {locale === 'zh' ? '当前方案' : 'Active Plan'}
              </span>
              {effectiveTier === 'owner_testing' && (
                <span className="rounded-full bg-spark/20 border border-spark/40 px-2.5 py-0.5 font-mono text-[11px] font-bold text-spark-ink">
                  Owner Testing
                </span>
              )}
            </div>
            <h2 className="text-xl font-extrabold text-ink">{planLabel}</h2>
          </div>

          <Link
            href="/pricing"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            <span>{locale === 'zh' ? '升级方案' : 'Upgrade Plan'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-xl border border-border bg-canvas p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <Sparkles className="h-4 w-4 text-accent" />
              <span>
                {locale === 'zh'
                  ? '今日 Gemini AI 导师使用量'
                  : 'Daily AI Tutor Quota'}
              </span>
            </span>
            <span className="font-mono font-bold text-ink">
              {usage.used} / {usage.limit}{' '}
              <span className="text-ink-secondary font-normal">
                ({usage.remaining} {locale === 'zh' ? '次可用' : 'left'})
              </span>
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-subtle">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${quotaPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {tiers.map((item) => {
            const isCurrent = effectiveTier === item.tier;
            return (
              <div
                key={item.tier}
                className={`rounded-xl border p-4 space-y-2 min-w-0 ${
                  isCurrent
                    ? 'border-accent bg-accent/8'
                    : 'border-border bg-canvas/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-ink">{item.name[locale]}</span>
                  {isCurrent && (
                    <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                  )}
                </div>
                <p className="font-mono text-sm font-extrabold text-accent">
                  {item.price[locale]}
                </p>
                <p className="text-xs text-ink-secondary">{item.units[locale]}</p>
                <p className="text-xs font-mono font-semibold text-ink">
                  {item.limit} {locale === 'zh' ? '次 AI 导师 / 天' : 'AI Tutor / day'}
                </p>
              </div>
            );
          })}
        </div>

        {devSwitcherVisible && (
          <div className="rounded-xl border border-dashed border-spark/60 bg-spark/10 p-4 space-y-2.5">
            <span className="font-mono text-xs font-bold uppercase text-spark-ink block">
              Dev Plan Switcher (Non-Production Only)
            </span>
            <div className="flex flex-wrap gap-2">
              {(['free', 'lifetime', 'pro'] as PlanTier[]).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => void onSetDevPlanTier(tier)}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 font-mono text-xs font-bold uppercase cursor-pointer transition-colors ${
                    effectiveTier === tier
                      ? 'border-accent bg-accent text-white'
                      : 'border-border bg-surface text-ink hover:bg-subtle'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}