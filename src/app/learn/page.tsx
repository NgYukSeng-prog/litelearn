'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { CURRICULUM_ROADMAP, type RoadmapUnit } from '@/curriculum/roadmap';
import { useLocale } from '@/i18n/LocaleProvider';
import { useProgress } from '@/lib/progress/useProgress';
import { canAccessUnit, getUnitAccessBlockReason } from '@/lib/entitlements';
import { UpgradeModal } from '@/components/lesson/UpgradeModal';
import { LoginRequiredModal } from '@/components/lesson/LoginRequiredModal';

type FilterMode = 'all' | 'free' | 'in_progress' | 'completed';

export default function LearnDashboardPage() {
  const { locale } = useLocale();
  const {
    snapshot,
    effectiveTier,
    isAuthenticated,
    planLabel,
    completedUnitCodes,
    totalXp,
    completionPct,
    streakDays,
    continueUnit,
    setDevPlanTier,
    devSwitcherVisible,
  } = useProgress();

  const [filter, setFilter] = useState<FilterMode>('all');
  const [lockedPreviewUnit, setLockedPreviewUnit] =
    useState<RoadmapUnit | null>(null);
  const [loginGateUnit, setLoginGateUnit] =
    useState<RoadmapUnit | null>(null);

  const filterOptions: Array<{ id: FilterMode; label: { en: string; zh: string } }> = [
    { id: 'all', label: { en: 'All Levels', zh: '全部关卡' } },
    { id: 'free', label: { en: 'Starter Labs (1.1–4.1)', zh: '入门免费 (1.1–4.1)' } },
    { id: 'in_progress', label: { en: 'In Progress', zh: '进行中' } },
    { id: 'completed', label: { en: 'Completed', zh: '已完成' } },
  ];

  const filteredModules = useMemo(() => {
    return CURRICULUM_ROADMAP.map((mod) => {
      const units = mod.units.filter((u) => {
        const rec = snapshot.units[u.code];
        const isDone = Boolean(rec?.quizPassed);
        const isStarted =
          !isDone &&
          Boolean(rec && (rec.completedMissions.length > 0 || rec.completedSteps.length > 0));

        if (filter === 'free') return u.access === 'free' || u.access === 'account';
        if (filter === 'completed') return isDone;
        if (filter === 'in_progress') return isStarted;
        return true;
      });
      return { ...mod, units };
    }).filter((mod) => mod.units.length > 0);
  }, [filter, snapshot.units]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] space-y-8">
      {/* Top Progress Summary Card */}
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent hover:bg-accent/20 transition-colors"
              >
                <Award className="h-3.5 w-3.5" />
                <span>
                  {effectiveTier === 'owner_testing'
                    ? 'Owner Testing'
                    : planLabel === 'lifetime'
                    ? locale === 'zh'
                      ? '终身建造者版'
                      : 'Lifetime Builder'
                    : planLabel === 'pro'
                    ? locale === 'zh'
                      ? 'Pro 会员'
                      : 'Pro Monthly'
                    : locale === 'zh'
                    ? '免费探索版'
                    : 'Free Explorer'}
                </span>
              </Link>
              <span className="font-mono text-xs text-ink-secondary">
                {completedUnitCodes.length} / 18{' '}
                {locale === 'zh' ? '单元已完成' : 'units complete'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              {locale === 'zh' ? '你的交互式技术学习地图' : 'Your Interactive Learning Map'}
            </h1>
            <p className="text-sm text-ink-secondary max-w-2xl">
              {locale === 'zh'
                ? '第 1.1 单元免登录直接体验；免费登录后即刻解锁 7 个入门实验（涵盖大模型、服务器、SQL 与 MCP）。'
                : 'Unit 1.1 Free Trial · Sign in free to unlock 7 starter labs across LLMs, Servers, SQL & MCP.'}
            </p>
          </div>

          <Link
            href={`/learn/${continueUnit.moduleSlug}/${continueUnit.slug}`}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-accent-hover transition-colors shrink-0"
          >
            <span>
              {locale === 'zh'
                ? `继续学习 (${continueUnit.code}) →`
                : `Continue (${continueUnit.code}) →`}
            </span>
          </Link>
        </div>

        {/* Metrics + Progress Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-xl border border-border bg-canvas p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-ink-secondary">
              <span>{locale === 'zh' ? '总完成度' : 'Overall Progress'}</span>
              <span className="font-bold text-ink">{completionPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-subtle overflow-hidden">
              <div
                className="h-full bg-accent transition-all"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-canvas p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-ink-secondary">
                {locale === 'zh' ? '累计经验值' : 'Earned XP'}
              </p>
              <p className="mt-1 text-xl font-extrabold text-ink">{totalXp} XP</p>
            </div>
            <Zap className="h-6 w-6 text-spark-ink" />
          </div>

          <div className="rounded-xl border border-border bg-canvas p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-ink-secondary">
                {locale === 'zh' ? '活跃学习连击' : 'Active Streak'}
              </p>
              <p className="mt-1 text-xl font-extrabold text-ink">
                {streakDays} {locale === 'zh' ? '天' : streakDays === 1 ? 'day' : 'days'}
              </p>
            </div>
            <Flame className="h-6 w-6 text-spark-ink" />
          </div>
        </div>

        {/* Non-Production Dev Plan Switcher */}
        {devSwitcherVisible && (
          <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-ink-secondary">
              <Wrench className="h-3.5 w-3.5" />
              Dev Plan Switcher (Hidden in Production):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['free', 'lifetime', 'pro'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => void setDevPlanTier(tier)}
                  className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-mono font-semibold cursor-pointer ${
                    planLabel === tier
                      ? 'border-accent bg-accent text-white'
                      : 'border-border bg-canvas text-ink hover:border-accent'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {filterOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              filter === opt.id
                ? 'border-accent bg-accent text-white'
                : 'border-border bg-surface text-ink-secondary hover:text-ink'
            }`}
          >
            {opt.label[locale]}
          </button>
        ))}
      </div>

      {/* 6-Module Learning Path */}
      {filteredModules.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-ink">
            {locale === 'zh'
              ? '当前筛选条件下暂无单元，试试切换“全部关卡”或开始第一个实验吧！'
              : 'No units match this filter yet—switch to All Levels or start Unit 1.1!'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredModules.map((mod) => (
            <section
              key={mod.slug}
              className="rounded-2xl border border-border bg-surface p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border pb-4">
                <div className="space-y-1 min-w-0">
                  <span className="inline-flex items-center rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
                    {mod.levelBadge[locale]}
                  </span>
                  <h2 className="text-lg sm:text-xl font-bold text-ink">
                    {mod.title[locale]}
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-secondary">
                    {mod.subtitle[locale]}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-secondary shrink-0">
                  <Clock className="h-3.5 w-3.5 text-accent" />
                  {mod.estimatedMinutes} {locale === 'zh' ? '分钟' : 'min'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mod.units.map((unit) => {
                  const blockReason = getUnitAccessBlockReason(
                    unit.code,
                    effectiveTier,
                    isAuthenticated
                  );
                  const unlocked = blockReason === null;
                  const record = snapshot.units[unit.code];
                  const isDone = Boolean(record?.quizPassed);
                  const cardContent = (
                    <div className="flex h-full flex-col justify-between rounded-xl border border-border bg-canvas p-4 hover:border-accent/50 transition-colors min-w-0">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-ink-secondary">
                            Unit {unit.code}
                          </span>
                          {isDone ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 text-[11px] font-semibold text-success-ink">
                              <CheckCircle2 className="h-3 w-3" />
                              {locale === 'zh' ? '已完成' : 'Done'}
                            </span>
                          ) : unit.access === 'free' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-spark/15 px-2.5 py-0.5 text-[11px] font-semibold text-spark-ink">
                              <Sparkles className="h-3 w-3" />
                              {locale === 'zh' ? '免登录试学' : 'Free Trial'}
                            </span>
                          ) : unit.access === 'account' && !unlocked ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-accent/12 px-2.5 py-0.5 text-[11px] font-semibold text-accent border border-accent/25">
                              <Lock className="h-3 w-3" />
                              {locale === 'zh' ? '免费登录解锁' : 'Sign In Free'}
                            </span>
                          ) : unlocked ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                              {locale === 'zh' ? '已解锁' : 'Unlocked'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary border border-border">
                              <Lock className="h-3 w-3" />
                              {locale === 'zh' ? 'Pro / 终身版' : 'Pro / Lifetime'}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2.5 text-base font-bold text-ink leading-snug">
                          {unit.title[locale]}
                        </h3>
                        <p className="mt-1.5 text-xs sm:text-sm text-ink-secondary leading-relaxed">
                          {unit.summary[locale]}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-mono">
                        <span className="text-ink-secondary">
                          {unit.estimatedMinutes} {locale === 'zh' ? '分钟' : 'min'} · +{unit.xpReward} XP
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-accent">
                          <span>
                            {unlocked
                              ? locale === 'zh'
                                ? '进入实验'
                                : 'Open Lab'
                              : blockReason === 'login_required'
                              ? locale === 'zh'
                                ? '登录后开始'
                                : 'Sign In'
                              : locale === 'zh'
                              ? '预览详情'
                              : 'Preview'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  );

                  if (unlocked) {
                    return (
                      <Link
                        key={unit.code}
                        href={`/learn/${unit.moduleSlug}/${unit.slug}`}
                        className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {cardContent}
                      </Link>
                    );
                  }

                  return (
                    <button
                      key={unit.code}
                      type="button"
                      onClick={() => { if (blockReason === 'login_required') { setLoginGateUnit(unit); } else { setLockedPreviewUnit(unit); } }}
                      className="block w-full text-left rounded-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {cardContent}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <LoginRequiredModal target={loginGateUnit} locale={locale} onClose={() => setLoginGateUnit(null)} />

      <UpgradeModal
        unit={lockedPreviewUnit}
        locale={locale}
        onClose={() => setLockedPreviewUnit(null)}
        onDevSwitchPlan={(tier) => void setDevPlanTier(tier)}
      />
    </div>
  );
}