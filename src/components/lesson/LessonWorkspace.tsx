'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  FlaskConical,
  HelpCircle,
  Lock,
  Moon,
  Sparkles,
  Sun,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { LessonUnit, MissionTask, SimulatorLogEntry } from '@/curriculum/types';
import { useLocale } from '@/i18n/LocaleProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useProgress } from '@/lib/progress/useProgress';
import { canAccessUnit } from '@/lib/entitlements';
import { resolveSimulatorComponent } from '@/components/simulators/SimulatorRegistry';
import { LiteLearnLogo } from '@/components/brand/LiteLearnLogo';
import { GlossaryText } from './GlossaryText';
import { SimulatorFrame } from './SimulatorFrame';
import { getAdjacentUnits, getModuleBySlug } from '@/curriculum/units';

type MobileTab = 'guide' | 'sandbox' | 'quiz';

export function LessonWorkspace({ unit }: { unit: LessonUnit }) {
  const { locale, setLocale } = useLocale();
  const { theme, toggleTheme } = useTheme();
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

  const isQuizStage = stepIndex >= unit.steps.length;
  const currentStep = unit.steps[Math.min(stepIndex, Math.max(0, unit.steps.length - 1))];

  const activeMission: MissionTask | null = useMemo(() => {
    if (unit.missions.length === 0) return null;
    if (isQuizStage) {
      return unit.missions.find((m) => !completedMissions.includes(m.id)) ?? null;
    }
    const isLastReadingStep = stepIndex === unit.steps.length - 1;
    if (isLastReadingStep && unit.missions.length > unit.steps.length) {
      const remaining = unit.missions.slice(stepIndex);
      return (
        remaining.find((m) => !completedMissions.includes(m.id)) ??
        remaining[remaining.length - 1]
      );
    }
    return unit.missions[stepIndex] ?? unit.missions[unit.missions.length - 1];
  }, [completedMissions, isQuizStage, stepIndex, unit.missions, unit.steps.length]);

  const activeMissionDone = activeMission
    ? completedMissions.includes(activeMission.id)
    : true;

  const firstIncompleteMission = useMemo(
    () => unit.missions.find((m) => !completedMissions.includes(m.id)) ?? null,
    [completedMissions, unit.missions]
  );

  const spotlightMissionId =
    activeMission && !activeMissionDone
      ? activeMission.id
      : firstIncompleteMission?.id ?? null;

  const allMissionsDone =
    unit.missions.length === 0 ||
    unit.missions.every((m) => completedMissions.includes(m.id));

  const allQuizCorrect =
    unit.quiz.length > 0 &&
    unit.quiz.every((q) => selectedAnswers[q.id] === q.correctOptionId);

  const persistProgress = useCallback(
    (missions: string[], passed: boolean) => {
      const missionXp = missions.length * 15;
      const totalXp = passed ? Math.max(unit.xpReward, missionXp) : missionXp;
      saveUnitProgress({
        unitCode: unit.code,
        completedSteps: unit.steps
          .slice(0, Math.min(stepIndex + 1, unit.steps.length))
          .map((s) => s.id),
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

  const goToNextStage = () => {
    if (stepIndex < unit.steps.length) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      if (nextIdx >= unit.steps.length) {
        setMobileTab('quiz');
      }
    }
  };

  const nextButtonLabel =
    stepIndex < unit.steps.length - 1
      ? locale === 'zh'
        ? `继续第 ${stepIndex + 2} 步 →`
        : `Continue to Step ${stepIndex + 2} →`
      : locale === 'zh'
      ? '开始 2 题快测 →'
      : 'Start Quick Quiz →';

  const renderTopLessonBar = () => (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/95 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/"
            aria-label="LiteLearn Home"
            className="inline-flex min-h-[44px] items-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent shrink-0"
          >
            <LiteLearnLogo iconOnly size="md" className="sm:hidden" />
            <LiteLearnLogo compact size="md" className="hidden sm:inline-flex" />
          </Link>
          <Link
            href="/learn"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-border/80 bg-canvas px-3 py-1 text-xs font-semibold text-ink-secondary hover:text-ink hover:bg-subtle transition-colors shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{locale === 'zh' ? '地图' : 'Map'}</span>
          </Link>
        </div>

        <div className="hidden md:flex flex-col items-center min-w-0 flex-1 px-2">
          <p className="text-xs font-bold text-ink truncate max-w-md">
            <span className="font-mono text-accent mr-1.5">{unit.code}</span>
            {unit.title[locale]}
          </p>
          <div
            role="tablist"
            aria-label="Lesson Steps"
            className="mt-1 inline-flex items-center gap-1 rounded-full border border-border/70 bg-subtle/70 p-0.5"
          >
            {unit.steps.map((s, idx) => {
              const active = stepIndex === idx;
              const mission = unit.missions[idx];
              const done = mission ? completedMissions.includes(mission.id) : false;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStepIndex(idx)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-accent text-white shadow-xs'
                      : done
                      ? 'text-success-ink hover:bg-surface'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {locale === 'zh' ? `第 ${idx + 1} 步` : `Step ${idx + 1}`}
                </button>
              );
            })}
            {unit.quiz.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={isQuizStage}
                onClick={() => setStepIndex(unit.steps.length)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  isQuizStage
                    ? 'bg-accent text-white shadow-xs'
                    : quizPassed
                    ? 'text-success-ink hover:bg-surface'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {locale === 'zh' ? '快测' : 'Quiz'}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-border/80 bg-subtle p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              className={`min-h-[34px] px-2.5 rounded-full transition-colors cursor-pointer ${
                locale === 'en' ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('zh')}
              aria-pressed={locale === 'zh'}
              className={`min-h-[34px] px-2.5 rounded-full transition-colors cursor-pointer ${
                locale === 'zh' ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary'
              }`}
            >
              中文
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border/80 bg-surface text-ink-secondary hover:text-ink hover:bg-subtle cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-spark" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTutorOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-accent/30 bg-accent/10 px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold text-accent hover:bg-accent/15 cursor-pointer transition-colors"
          >
            <LiteLearnLogo iconOnly size="sm" />
            <span className="hidden sm:inline">
              {locale === 'zh' ? '问 AI 导师' : 'Ask AI Tutor'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
  const renderQuizCard = () => (
    <div className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-accent shrink-0" />
          <h2 className="text-base sm:text-lg font-bold text-ink">
            {locale === 'zh' ? '快速检验（2 题）' : 'Quick Check (2 Questions)'}
          </h2>
        </div>
        {quizPassed && (
          <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-3 py-1 text-xs font-bold text-success-ink">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {locale === 'zh' ? '已通关' : 'Unit Complete'}
          </span>
        )}
      </div>

      {unit.quiz.length === 0 ? (
        <p className="text-sm text-ink-secondary">
          {locale === 'zh'
            ? '使用右侧互动预览浏览本单元的核心系统流转。'
            : 'Use the interactive flow preview to explore how this stage fits into the full architecture.'}
        </p>
      ) : (
        <div className="space-y-5">
          {unit.quiz.map((q, qIdx) => {
            const chosen = selectedAnswers[q.id];
            const isCorrect = chosen === q.correctOptionId;
            return (
              <div key={q.id} className="space-y-2.5">
                <p className="text-sm font-semibold text-ink leading-snug">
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
                        className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors cursor-pointer ${
                          active
                            ? optCorrect
                              ? 'border-success/60 bg-success/10 text-ink font-semibold'
                              : 'border-danger/60 bg-danger/10 text-ink'
                            : 'border-border/80 bg-canvas text-ink hover:border-accent/50'
                        }`}
                      >
                        <span className="min-w-0 flex-1">{opt.text[locale]}</span>
                      </button>
                    );
                  })}
                </div>
                {chosen && (
                  <p
                    className={`text-xs leading-relaxed rounded-xl px-3.5 py-2.5 ${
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
                ? '题目全部答对！请在沙盒中完成剩余任务即可正式通关。'
                : 'Quiz answers look great! Finish the remaining sandbox action to complete this unit.'}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setStepIndex(Math.max(0, unit.steps.length - 1));
                setMobileTab('guide');
              }}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-border/80 bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:bg-subtle cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{locale === 'zh' ? '回到步骤' : 'Back to Steps'}</span>
            </button>

            {quizPassed && next && (
              <Link
                href={`/learn/${next.moduleSlug}/${next.slug}`}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
              >
                <span>
                  {locale === 'zh'
                    ? `下一单元 (${next.code}) →`
                    : `Next Unit (${next.code}) →`}
                </span>
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const renderFocusedCoachCard = () => (
    <div className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 shadow-sm space-y-5">
      {unit.missions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-border/70">
          <div className="flex items-center gap-2">
            {unit.missions.map((m, mIdx) => {
              const done = completedMissions.includes(m.id);
              const isFocused = activeMission?.id === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  title={m.label[locale]}
                  onClick={() =>
                    setStepIndex(Math.min(mIdx, Math.max(0, unit.steps.length - 1)))
                  }
                  className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[11px] font-mono font-bold transition-all cursor-pointer ${
                    done
                      ? 'bg-success/15 text-success-ink border border-success/40'
                      : isFocused
                      ? 'bg-accent text-white shadow-xs'
                      : 'bg-subtle text-ink-secondary border border-border/70'
                  }`}
                >
                  {done ? '✓' : mIdx + 1}
                </button>
              );
            })}
            <span className="text-xs font-mono font-semibold text-ink-secondary ml-1">
              {completedMissions.length} / {unit.missions.length}{' '}
              {locale === 'zh' ? '已完成' : 'completed'}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-spark-ink">
            <Zap className="h-3.5 w-3.5" />+{unit.xpReward} XP
          </span>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
            {locale === 'zh' ? `第 ${stepIndex + 1} 步` : `Step ${stepIndex + 1}`}
          </span>
          <span className="text-ink-secondary/40">·</span>
          <span className="text-xs text-ink-secondary">{mod?.title[locale]}</span>
        </div>

        <h1 className="text-xl font-extrabold text-ink leading-snug">
          {currentStep.heading[locale]}
        </h1>

        <GlossaryText text={currentStep.body[locale]} locale={locale} />

        <p className="text-xs sm:text-sm text-ink-secondary bg-subtle/60 rounded-xl px-3.5 py-2.5 leading-relaxed">
          <span className="font-semibold text-ink">
            {locale === 'zh' ? '小贴士：' : 'Takeaway: '}
          </span>
          {currentStep.keyTakeaway[locale]}
        </p>
      </div>

      {activeMission && (
        <div
          className={`rounded-2xl border p-4 transition-all space-y-2 ${
            activeMissionDone
              ? 'border-success/50 bg-success/10'
              : 'border-spark/55 bg-spark/10'
          }`}
        >
          <div className="flex items-center gap-2">
            {activeMissionDone ? (
              <CheckCircle2 className="h-4 w-4 text-success-ink shrink-0" />
            ) : (
              <span className="h-2.5 w-2.5 rounded-full bg-spark animate-pulse shrink-0" />
            )}
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                activeMissionDone ? 'text-success-ink' : 'text-spark-ink'
              }`}
            >
              {activeMissionDone
                ? locale === 'zh'
                  ? '✓ 太棒了！+15 XP'
                  : '✓ Nice! +15 XP'
                : locale === 'zh'
                ? '👉 轮到你了（右侧动手试一下）'
                : '👉 Your Turn (Action)'}
            </span>
          </div>

          <p className="text-sm font-semibold text-ink leading-snug">
            {activeMission.label[locale]}
          </p>
          {!activeMissionDone && (
            <p className="text-xs text-ink-secondary leading-relaxed">
              {activeMission.hint[locale]}
            </p>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2.5 pt-1">
        <button
          type="button"
          disabled={stepIndex === 0}
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-border/80 bg-canvas px-3.5 py-2 text-xs font-semibold text-ink disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>{locale === 'zh' ? '上一步' : 'Back'}</span>
        </button>

        <button
          type="button"
          onClick={goToNextStage}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
            activeMissionDone
              ? 'bg-accent text-white shadow-sm hover:bg-accent-hover'
              : 'border border-accent/35 bg-accent/10 text-accent hover:bg-accent/20'
          }`}
        >
          <span>{nextButtonLabel}</span>
        </button>
      </div>
    </div>
  );

  if (!hasAccess) {
    return (
      <div className="flex flex-col flex-1 min-w-0">
        {renderTopLessonBar()}
        <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-16 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-spark/15 px-3 py-1 text-xs font-bold text-spark-ink">
              <Lock className="h-3.5 w-3.5" />
              <span>
                {locale === 'zh'
                  ? 'Pro / 终身版进阶实验室'
                  : 'Pro / Lifetime Interactive Lab'}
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
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-w-0 bg-canvas">
      {renderTopLessonBar()}

      <div className="lg:hidden border-b border-border/80 bg-surface/80 px-4 py-2">
        <div className="flex items-center justify-between gap-2 mb-2 md:hidden">
          <p className="text-xs font-bold text-ink truncate">
            <span className="font-mono text-accent mr-1.5">{unit.code}</span>
            {unit.title[locale]}
          </p>
          <span className="font-mono text-[11px] font-semibold text-ink-secondary shrink-0">
            {completedMissions.length}/{unit.missions.length}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-border/80 bg-subtle p-1">
          {(
            [
              { id: 'guide', icon: BookOpen, label: locale === 'zh' ? '指引' : 'Guide' },
              { id: 'sandbox', icon: FlaskConical, label: locale === 'zh' ? '沙盒' : 'Sandbox' },
              { id: 'quiz', icon: HelpCircle, label: locale === 'zh' ? '快测' : 'Quiz' },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMobileTab(tab.id);
                  if (tab.id === 'quiz') {
                    setStepIndex(unit.steps.length);
                  } else if (tab.id === 'guide' && isQuizStage) {
                    setStepIndex(0);
                  }
                }}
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

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`lg:col-span-5 space-y-4 min-w-0 ${
              mobileTab === 'sandbox' ? 'hidden lg:block' : ''
            }`}
          >
            {isQuizStage || mobileTab === 'quiz'
              ? renderQuizCard()
              : renderFocusedCoachCard()}
          </div>

          <div
            className={`lg:col-span-7 min-w-0 space-y-4 ${
              mobileTab === 'sandbox' ? 'block' : 'hidden lg:block'
            }`}
          >
            {activeMission && (
              <div
                className={`lg:hidden rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                  activeMissionDone
                    ? 'border-success/50 bg-success/10'
                    : 'border-spark/55 bg-spark/10'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      activeMissionDone ? 'text-success-ink' : 'text-spark-ink'
                    }`}
                  >
                    {activeMissionDone
                      ? locale === 'zh'
                        ? '✓ 太棒了！+15 XP'
                        : '✓ Nice! +15 XP'
                      : locale === 'zh'
                      ? '👉 当前目标'
                      : '👉 Your Turn'}
                  </p>
                  <p className="text-xs font-semibold text-ink leading-snug mt-0.5">
                    {activeMission.label[locale]}
                  </p>
                </div>
                {activeMissionDone && (
                  <button
                    type="button"
                    onClick={() => {
                      goToNextStage();
                      setMobileTab(
                        stepIndex >= unit.steps.length - 1 ? 'quiz' : 'guide'
                      );
                    }}
                    className="shrink-0 min-h-[38px] rounded-xl bg-accent px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {locale === 'zh' ? '下一步 →' : 'Next →'}
                  </button>
                )}
              </div>
            )}

            <SimulatorFrame
              title={unit.title[locale]}
              locale={locale}
              logEntry={logEntry}
              onReset={handleResetDemo}
            >
              <SimulatorComponent
                locale={locale}
                completedMissions={completedMissions}
                activeMissionId={spotlightMissionId}
                onMissionComplete={handleMissionComplete}
                onStateSummaryChange={setSandboxSummary}
                onLogChange={setLogEntry}
                resetSignal={resetSignal}
              />
            </SimulatorFrame>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {prev ? (
                <Link
                  href={`/learn/${prev.moduleSlug}/${prev.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border/80 bg-surface px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle"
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
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border/80 bg-surface px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle"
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
              <div className="flex items-center gap-2.5">
                <LiteLearnLogo iconOnly size="sm" />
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