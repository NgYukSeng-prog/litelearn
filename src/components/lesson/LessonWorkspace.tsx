'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  FlaskConical,
  HelpCircle,
  Lock,
  Sparkles,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { LessonUnit, SimulatorLogEntry } from '@/curriculum/types';
import { useLocale } from '@/i18n/LocaleProvider';
import { useProgress } from '@/lib/progress/useProgress';
import { canAccessUnit } from '@/lib/entitlements';
import { resolveSimulatorComponent } from '@/components/simulators/SimulatorRegistry';
import { GlossaryText } from './GlossaryText';
import { SimulatorFrame } from './SimulatorFrame';
import { getAdjacentUnits, getModuleBySlug } from '@/curriculum/units';

type MobileTab = 'guide' | 'sandbox' | 'quiz';

export function LessonWorkspace({ unit }: { unit: LessonUnit }) {
  const { locale, setLocale } = useLocale();
  const {
    snapshot,
    effectiveTier,
    saveUnitProgress,
    setDevPlanTier,
    devSwitcherVisible,
  } = useProgress();

  const savedRecord = snapshot.units[unit.code];
  const [stepIndex, setStepIndex] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileTab>('guide');
  const [completedMissions, setCompletedMissions] = useState<string[]>(
    savedRecord?.completedMissions ?? []
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [quizPassed, setQuizPassed] = useState<boolean>(
    savedRecord?.quizPassed ?? false
  );
  const [resetSignal, setResetSignal] = useState(0);
  const [logEntry, setLogEntry] = useState<SimulatorLogEntry | null>(null);
  const [sandboxSummary, setSandboxSummary] = useState('');
  const [tutorOpen, setTutorOpen] = useState(false);

  // Sync saved state when localStorage loads
  useEffect(() => {
    if (!savedRecord) return;
    setCompletedMissions((prev) =>
      Array.from(new Set([...prev, ...savedRecord.completedMissions]))
    );
    if (savedRecord.quizPassed) setQuizPassed(true);
  }, [savedRecord]);

  const mod = getModuleBySlug(unit.moduleSlug);
  const { prev, next } = getAdjacentUnits(unit.moduleSlug, unit.slug);
  const hasAccess = canAccessUnit(unit.code, effectiveTier);
  const SimulatorComponent = useMemo(
    () => resolveSimulatorComponent(unit.simulatorId),
    [unit.simulatorId]
  );

  const currentStep = unit.steps[Math.min(stepIndex, unit.steps.length - 1)];
  const allMissionsDone =
    unit.missions.length === 0 ||
    unit.missions.every((m) => completedMissions.includes(m.id));

  const allQuizCorrect =
    unit.quiz.length > 0 &&
    unit.quiz.every((q) => selectedAnswers[q.id] === q.correctOptionId);

  const persistProgress = useCallback(
    (missions: string[], passed: boolean) => {
      const missionXp = missions.length * 10;
      const totalXp = passed ? Math.max(unit.xpReward, missionXp) : missionXp;
      saveUnitProgress({
        unitCode: unit.code,
        completedSteps: unit.steps.slice(0, stepIndex + 1).map((s) => s.id),
        completedMissions: missions,
        quizPassed: passed,
        xpAwarded: totalXp,
        completedAt: passed ? new Date().toISOString() : null,
      });
    },
    [saveUnitProgress, stepIndex, unit.code, unit.steps, unit.xpReward]
  );

  const handleMissionComplete = useCallback(
    (missionId: string) => {
      setCompletedMissions((prev) => {
        if (prev.includes(missionId)) return prev;
        const nextMissions = [...prev, missionId];
        persistProgress(nextMissions, quizPassed);
        return nextMissions;
      });
    },
    [persistProgress, quizPassed]
  );

  const handleSelectOption = (questionId: string, optionId: string) => {
    const nextAnswers = { ...selectedAnswers, [questionId]: optionId };
    setSelectedAnswers(nextAnswers);

    const nowAllCorrect =
      unit.quiz.length > 0 &&
      unit.quiz.every((q) => nextAnswers[q.id] === q.correctOptionId);

    if (nowAllCorrect && allMissionsDone && !quizPassed) {
      setQuizPassed(true);
      persistProgress(completedMissions, true);
    }
  };

  useEffect(() => {
    if (allQuizCorrect && allMissionsDone && !quizPassed) {
      setQuizPassed(true);
      persistProgress(completedMissions, true);
    }
  }, [allQuizCorrect, allMissionsDone, quizPassed, completedMissions, persistProgress]);

  const handleResetDemo = () => {
    setResetSignal((n) => n + 1);
    setLogEntry(null);
  };

  const renderQuizSection = () => (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm sm:text-base font-bold text-ink flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-accent shrink-0" />
          <span>{locale === 'zh' ? '知识快测（2 题）' : 'Micro-Quiz (2 Questions)'}</span>
        </h3>
        {quizPassed && (
          <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-bold text-success-ink">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {locale === 'zh' ? '已通关' : 'Unit Complete'}
          </span>
        )}
      </div>

      {unit.quiz.length === 0 ? (
        <p className="text-xs sm:text-sm text-ink-secondary">
          {locale === 'zh'
            ? '本单元交互沙盒与测试题正在最后装配中，请先体验右侧架构演示。'
            : 'Use the interactive flow preview to explore how this stage fits into the full architecture.'}
        </p>
      ) : (
        <div className="space-y-5">
          {unit.quiz.map((q, qIdx) => {
            const chosen = selectedAnswers[q.id];
            const isCorrect = chosen === q.correctOptionId;
            return (
              <div key={q.id} className="space-y-2.5">
                <p className="text-xs sm:text-sm font-semibold text-ink">
                  {qIdx + 1}. {q.prompt[locale]}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const active = chosen === opt.id;
                    const optCorrect = opt.id === q.correctOptionId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(q.id, opt.id)}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-xs sm:text-sm transition-colors cursor-pointer ${
                          active
                            ? optCorrect
                              ? 'border-success/60 bg-success/10 text-ink font-semibold'
                              : 'border-danger/60 bg-danger/10 text-ink'
                            : 'border-border bg-canvas text-ink hover:border-accent/50'
                        }`}
                      >
                        <span className="min-w-0 flex-1">{opt.text[locale]}</span>
                      </button>
                    );
                  })}
                </div>
                {chosen && (
                  <p
                    className={`text-xs leading-relaxed rounded-lg px-3 py-2 ${
                      isCorrect
                        ? 'bg-success/10 text-success-ink'
                        : 'bg-danger/10 text-danger-ink'
                    }`}
                  >
                    {q.explanation[locale]}
                  </p>
                )}
              </div>
            );
          })}

          {allQuizCorrect && !allMissionsDone && (
            <div className="rounded-xl border border-spark/40 bg-spark/10 px-3.5 py-2.5 text-xs text-spark-ink font-medium">
              {locale === 'zh'
                ? '题目全部答对！请在沙盒中完成全部实战任务即可正式通关领取奖励。'
                : 'Quiz answers look great! Finish all sandbox missions to officially complete this unit.'}
            </div>
          )}

          {quizPassed && next && (
            <Link
              href={`/learn/${next.moduleSlug}/${next.slug}`}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
            >
              <span>
                {locale === 'zh'
                  ? `下一单元 (${next.code}) →`
                  : `Next Unit (${next.code}) →`}
              </span>
            </Link>
          )}
        </div>
      )}
    </div>
  );

  if (!hasAccess) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-16 space-y-6">
        <Link
          href="/learn"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{locale === 'zh' ? '返回学习路线图' : 'Back to Map'}</span>
        </Link>

        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-spark/15 px-3 py-1 text-xs font-bold text-spark-ink">
            <Lock className="h-3.5 w-3.5" />
            <span>
              {locale === 'zh' ? 'Pro / 终身版进阶实验室' : 'Pro / Lifetime Interactive Lab'}
            </span>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-xs text-ink-secondary">
              Unit {unit.code} · {mod?.title[locale]}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">
              {unit.title[locale]}
            </h1>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              {unit.subtitle[locale]}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/pricing"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              <Sparkles className="h-4 w-4" />
              <span>
                {locale === 'zh' ? '升级解锁全部 18 个实验室' : 'Unlock All 18 Labs'}
              </span>
            </Link>
            <Link
              href="/learn"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-subtle"
            >
              {locale === 'zh' ? '浏览 7 个免费试学单元' : 'Explore 7 Free Previews'}
            </Link>
          </div>

          {devSwitcherVisible && (
            <div className="pt-4 border-t border-border space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-mono font-semibold text-ink-secondary">
                <Wrench className="h-3.5 w-3.5" />
                <span>Dev Plan Switcher (Local Non-Production Only)</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {(['lifetime', 'pro'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => void setDevPlanTier(tier)}
                    className="min-h-[40px] rounded-xl border border-border bg-canvas px-3.5 py-1.5 text-xs font-mono font-semibold text-ink hover:border-accent cursor-pointer"
                  >
                    Unlock with Dev {tier}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-w-0">
      {/* Top Lesson Bar */}
      <div className="border-b border-border bg-surface/95">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/learn"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '路线图' : 'Map'}</span>
            </Link>
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-semibold text-accent truncate">
                Unit {unit.code} · {mod?.title[locale]}
              </p>
              <h1 className="text-sm sm:text-base font-bold text-ink truncate">
                {unit.title[locale]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Step progress indicator */}
            <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-border bg-canvas px-3 py-1 text-xs font-mono text-ink-secondary">
              <span>
                {locale === 'zh' ? '步骤' : 'Step'} {stepIndex + 1} /{' '}
                {unit.steps.length}
              </span>
            </div>

            {/* Compact EN | 中文 Toggle */}
            <div className="inline-flex items-center rounded-full border border-border bg-subtle p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`min-h-[32px] px-2.5 rounded-full cursor-pointer ${
                  locale === 'en' ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale('zh')}
                className={`min-h-[32px] px-2.5 rounded-full cursor-pointer ${
                  locale === 'zh' ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
                }`}
              >
                中文
              </button>
            </div>

            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-accent/10 border border-accent/25 px-3 py-1.5 text-xs sm:text-sm font-semibold text-accent hover:bg-accent/20 cursor-pointer"
            >
              <Bot className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">
                {locale === 'zh' ? '问 AI 导师' : 'Ask AI Tutor'}
              </span>
              <span className="sm:hidden">Tutor</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Tab Switcher (< lg) */}
      <div className="lg:hidden border-b border-border bg-canvas px-4 py-2">
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-subtle p-1">
          {(
            [
              { id: 'guide', icon: BookOpen, label: locale === 'zh' ? '指南' : 'Guide' },
              { id: 'sandbox', icon: FlaskConical, label: locale === 'zh' ? '沙盒' : 'Sandbox' },
              { id: 'quiz', icon: HelpCircle, label: locale === 'zh' ? '测验' : 'Quiz' },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileTab(tab.id)}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  active
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split-Screen Workspace (42% Guide / 58% Sandbox on lg+) */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Pane (Guide + Missions + Desktop Quiz) */}
          <div
            className={`lg:col-span-5 space-y-5 min-w-0 ${
              mobileTab === 'sandbox' ? 'hidden lg:block' : ''
            }`}
          >
            {/* Micro-Step Card */}
            <div
              className={`rounded-2xl border border-border bg-surface p-5 space-y-4 ${
                mobileTab === 'quiz' ? 'hidden lg:block' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-accent">
                  {locale === 'zh' ? '微课步骤' : 'Step'} {stepIndex + 1} /{' '}
                  {unit.steps.length}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-spark-ink">
                  <Zap className="h-3.5 w-3.5" />+{unit.xpReward} XP
                </span>
              </div>

              <h2 className="text-lg font-bold text-ink leading-snug">
                {currentStep.heading[locale]}
              </h2>

              <GlossaryText
                text={currentStep.body[locale]}
                locale={locale}
              />

              <div className="rounded-xl border border-accent/20 bg-accent/5 px-3.5 py-2.5 text-xs sm:text-sm text-ink">
                <span className="font-bold text-accent">
                  {locale === 'zh' ? '核心要点：' : 'Key takeaway: '}
                </span>
                {currentStep.keyTakeaway[locale]}
              </div>

              {unit.steps.length > 1 && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={stepIndex === 0}
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-border bg-canvas px-3.5 py-2 text-xs font-semibold text-ink disabled:opacity-40 cursor-pointer disabled:cursor-default"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>{locale === 'zh' ? '上一步' : 'Prev'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={stepIndex === unit.steps.length - 1}
                    onClick={() =>
                      setStepIndex((i) => Math.min(unit.steps.length - 1, i + 1))
                    }
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-40 cursor-pointer disabled:cursor-default"
                  >
                    <span>{locale === 'zh' ? '下一步' : 'Next'}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Auto-Checked Mission Checklist */}
            {unit.missions.length > 0 && (
              <div
                className={`rounded-2xl border border-border bg-surface p-5 space-y-3 ${
                  mobileTab === 'quiz' ? 'hidden lg:block' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-ink">
                    {locale === 'zh' ? '沙盒实战任务' : 'Hands-On Missions'}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-success-ink">
                    {completedMissions.length} / {unit.missions.length}
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {unit.missions.map((mission) => {
                    const done = completedMissions.includes(mission.id);
                    return (
                      <li
                        key={mission.id}
                        className={`rounded-xl border p-3 transition-colors ${
                          done
                            ? 'border-success/40 bg-success/10'
                            : 'border-border bg-canvas'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 text-success-ink shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="h-4 w-4 text-ink-secondary shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1 space-y-1">
                            <p
                              className={`text-xs sm:text-sm font-semibold leading-snug ${
                                done ? 'text-ink' : 'text-ink'
                              }`}
                            >
                              {mission.label[locale]}
                            </p>
                            <p className="text-[11px] sm:text-xs text-ink-secondary">
                              {done
                                ? locale === 'zh'
                                  ? '已完成 (+10 XP)'
                                  : 'Completed (+10 XP)'
                                : mission.hint[locale]}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Micro-Quiz (Visible on Desktop lg+ OR Mobile Quiz Tab) */}
            <div className={mobileTab === 'quiz' ? 'block' : 'hidden lg:block'}>
              {renderQuizSection()}
            </div>
          </div>

          {/* Right Pane (Interactive Simulator Stage — 58%) */}
          <div
            className={`lg:col-span-7 min-w-0 space-y-4 ${
              mobileTab === 'sandbox' ? 'block' : 'hidden lg:block'
            }`}
          >
            <SimulatorFrame
              title={unit.title[locale]}
              locale={locale}
              logEntry={logEntry}
              onReset={handleResetDemo}
            >
              <SimulatorComponent
                locale={locale}
                completedMissions={completedMissions}
                onMissionComplete={handleMissionComplete}
                onStateSummaryChange={setSandboxSummary}
                onLogChange={setLogEntry}
                resetSignal={resetSignal}
              />
            </SimulatorFrame>

            {/* Prev / Next Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {prev ? (
                <Link
                  href={`/learn/${prev.moduleSlug}/${prev.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{prev.code}</span>
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link
                  href={`/learn/${next.moduleSlug}/${next.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle"
                >
                  <span>
                    {locale === 'zh' ? '下一课' : 'Next'} ({next.code})
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Contextual AI Tutor Preview Drawer */}
      {tutorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="AI Tutor"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
            onClick={() => setTutorOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-accent" />
                <h2 className="text-base font-bold text-ink">
                  {locale === 'zh' ? 'LiteLearn AI 导师' : 'LiteLearn AI Tutor'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setTutorOpen(false)}
                aria-label="Close AI Tutor"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl border border-border bg-canvas p-3.5 space-y-1.5">
              <p className="text-[11px] font-mono font-bold uppercase text-accent">
                {locale === 'zh' ? '当前读取的沙盒上下文' : 'Live Sandbox Context'}
              </p>
              <p className="font-mono text-xs text-ink-secondary break-words">
                {sandboxSummary || `Unit ${unit.code} · ${unit.title.en}`}
              </p>
            </div>

            <p className="text-sm text-ink-secondary leading-relaxed">
              {locale === 'zh'
                ? 'AI 导师需要登录免费账号后调用服务端 Gemini 接口（防刷配额：免费版每日 5 次，终身版 40 次，Pro 版 100 次）。'
                : 'To protect daily Gemini API quotas (5/day Free, 40/day Lifetime, 100/day Pro), sign in with a free account before asking the live AI Tutor.'}
            </p>

            <div className="flex flex-col gap-2.5 pt-2">
              <Link
                href="/login"
                onClick={() => setTutorOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
              >
                {locale === 'zh' ? '登录以启用 AI 导师' : 'Sign In for AI Tutor'}
              </Link>
              <button
                type="button"
                onClick={() => setTutorOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-subtle px-4 py-2.5 text-sm font-semibold text-ink cursor-pointer"
              >
                {locale === 'zh' ? '继续在沙盒中实验' : 'Keep Exploring Sandbox'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}