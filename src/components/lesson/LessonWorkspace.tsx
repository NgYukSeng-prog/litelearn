'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  FlaskConical,
  HelpCircle,
  Lock,
  Moon,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { LessonUnit, MissionTask, SimulatorLogEntry } from '@/curriculum/types';
import { useLocale } from '@/i18n/LocaleProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useProgress } from '@/lib/progress/useProgress';
import { canAccessUnit, getUnitAccessBlockReason } from '@/lib/entitlements';
import { resolveSimulatorComponent } from '@/components/simulators/SimulatorRegistry';
import { LiteLearnLogo } from '@/components/brand/LiteLearnLogo';
import { GlossaryText } from './GlossaryText';
import { SimulatorFrame } from './SimulatorFrame';
import { AiTutorDrawer } from './AiTutorDrawer';
import { LoginGateCard, LoginRequiredModal, type LoginGateTarget } from './LoginRequiredModal';
import { getAdjacentUnits, getModuleBySlug } from '@/curriculum/units';
import { getAllRoadmapUnits } from '@/curriculum/roadmap';

type MobileTab = 'guide' | 'sandbox';

export function LessonWorkspace({ unit }: { unit: LessonUnit }) {
  const { locale, setLocale } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const {
    snapshot,
    effectiveTier,
    isAuthenticated,
    saveUnitProgress,
    setDevPlanTier,
    devSwitcherVisible,
  } = useProgress();

  const savedRecord = snapshot.units[unit.code];
  const [stepIndex, setStepIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileTab>('guide');
  const [fullSandbox, setFullSandbox] = useState(false);
  const [completedMissions, setCompletedMissions] = useState<string[]>(
    savedRecord?.completedMissions ?? []
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [quizPassed, setQuizPassed] = useState<boolean>(
    savedRecord?.quizPassed ?? false
  );
  const [showCelebration, setShowCelebration] = useState<boolean>(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [logEntry, setLogEntry] = useState<SimulatorLogEntry | null>(null);
  const [sandboxSummary, setSandboxSummary] = useState('');
  const [tutorOpen, setTutorOpen] = useState(false);
  const [loginGateTarget, setLoginGateTarget] = useState<LoginGateTarget | null>(null);

  useEffect(() => {
    if (!savedRecord) return;
    setCompletedMissions((prev) =>
      Array.from(new Set([...prev, ...savedRecord.completedMissions]))
    );
    if (savedRecord.quizPassed) setQuizPassed(true);
  }, [savedRecord]);

  const mod = getModuleBySlug(unit.moduleSlug);
  const { prev, next } = getAdjacentUnits(unit.moduleSlug, unit.slug);
  const blockReason = getUnitAccessBlockReason(unit.code, effectiveTier, isAuthenticated);
  const hasAccess = blockReason === null;
  const SimulatorComponent = useMemo(
    () => resolveSimulatorComponent(unit.simulatorId),
    [unit.simulatorId]
  );

  const isQuizStage = stepIndex >= unit.steps.length;
  const currentStep =
    unit.steps[Math.min(stepIndex, Math.max(0, unit.steps.length - 1))];

  const activeMission: MissionTask | null = useMemo(() => {
    if (unit.missions.length === 0) return null;
    return unit.missions[stepIndex] ?? unit.missions[unit.missions.length - 1];
  }, [stepIndex, unit.missions]);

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
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleFinishQuiz = () => {
    if (!allQuizCorrect) return;
    setQuizPassed(true);
    setShowCelebration(true);
    persistProgress(completedMissions, true);
  };

  const handleResetDemo = () => {
    setResetSignal((n) => n + 1);
    setLogEntry(null);
  };

  const goToStage = (idx: number) => {
    setStepIndex(idx);
    if (idx < unit.steps.length) {
      setShowCelebration(false);
    } else {
      setQuestionIndex(0);
    }
  };

  const goToNextStep = () => {
    if (stepIndex < unit.steps.length - 1) {
      setStepIndex(stepIndex + 1);
      setMobileTab('guide');
    } else {
      setStepIndex(unit.steps.length);
      setQuestionIndex(0);
    }
  };

  const renderStageStepper = (compact = false) => (
    <nav
      aria-label="Lesson Stages"
      className={`inline-flex items-center gap-1 rounded-full border border-border/70 bg-subtle/75 p-0.5 ${
        compact ? 'w-full justify-center' : ''
      }`}
    >
      {unit.steps.map((s, idx) => {
        const active = stepIndex === idx;
        const mission = unit.missions[idx];
        const done = mission ? completedMissions.includes(mission.id) : false;
        return (
          <React.Fragment key={s.id}>
            <button
              type="button"
              onClick={() => goToStage(idx)}
              aria-current={active ? 'step' : undefined}
              className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-accent text-white shadow-xs'
                  : done
                  ? 'bg-success/15 text-success-ink hover:bg-success/25'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {done && !active ? `✓ ${idx + 1}` : `${idx + 1}`}
            </button>
            <span className="text-[10px] text-ink-secondary/40 select-none">→</span>
          </React.Fragment>
        );
      })}
      <button
        type="button"
        onClick={() => goToStage(unit.steps.length)}
        aria-current={isQuizStage ? 'step' : undefined}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
          isQuizStage
            ? 'bg-accent text-white shadow-xs'
            : quizPassed
            ? 'bg-success/15 text-success-ink hover:bg-success/25'
            : 'text-ink-secondary hover:text-ink'
        }`}
      >
        <Star className="h-3 w-3" />
        <span>{locale === 'zh' ? '快测' : 'Quiz'}</span>
      </button>
    </nav>
  );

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
          <div className="mt-1">{renderStageStepper()}</div>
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
  const renderCenteredQuizStage = () => {
    if (showCelebration || quizPassed) {
      return (
        <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-16">
          <div className="rounded-3xl border border-success/40 bg-surface p-7 sm:p-10 shadow-lg text-center space-y-6">
            <div className="flex justify-center">
              <LiteLearnLogo iconOnly size="lg" className="scale-125" />
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3.5 py-1 text-xs font-bold text-success-ink">
              <Award className="h-4 w-4" />
              <span>{locale === 'zh' ? '单元已通关！' : 'Unit Complete!'}</span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">
                {unit.title[locale]}
              </h1>
              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed max-w-lg mx-auto">
                {unit.subtitle[locale]}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-2xl border border-spark/40 bg-spark/10 px-5 py-2.5 text-sm font-mono font-bold text-spark-ink">
              <Zap className="h-4 w-4" />
              <span>+{unit.xpReward} XP</span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              {unit.code === '6.3' ? (
                <Link
                  href="/certificate"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-accent-hover transition-colors shadow-sm"
                >
                  <Award className="h-4 w-4" />
                  <span>{locale === 'zh' ? '查看并打印毕业证书 →' : 'View Capstone Certificate →'}</span>
                </Link>
              ) : next ? (
                canAccessUnit(next.code, effectiveTier, isAuthenticated) ? (
                  <Link
                    href={`/learn/${next.moduleSlug}/${next.slug}`}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-accent-hover transition-colors shadow-sm"
                  >
                    <span>
                      {locale === 'zh'
                        ? `继续下一单元 (${next.code}) →`
                        : `Continue to Next Unit (${next.code}) →`}
                    </span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isAuthenticated) {
                        setLoginGateTarget({
                          code: next.code,
                          moduleSlug: next.moduleSlug,
                          slug: next.slug,
                          title: getAllRoadmapUnits().find((u) => u.code === next.code)?.title ?? { en: 'Unit ' + next.code, zh: '第 ' + next.code + ' 单元' },
                        });
                      } else {
                        window.location.href = '/pricing';
                      }
                    }}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-accent-hover transition-colors shadow-sm cursor-pointer"
                  >
                    <Lock className="h-4 w-4" />
                    <span>
                      {locale === 'zh'
                        ? `继续下一单元 (${next.code}) →`
                        : `Continue to Next Unit (${next.code}) →`}
                    </span>
                  </button>
                )
              ) : (
                <Link
                  href="/learn"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-accent-hover transition-colors"
                >
                  <span>{locale === 'zh' ? '返回学习地图 →' : 'Back to Learning Map →'}</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowCelebration(false);
                  setStepIndex(0);
                  setMobileTab('sandbox');
                }}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-border bg-canvas px-5 py-3 text-sm font-semibold text-ink hover:bg-subtle cursor-pointer"
              >
                <RotateCcw className="h-4 w-4 text-ink-secondary" />
                <span>{locale === 'zh' ? '回顾沙盒' : 'Review Sandbox'}</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (unit.quiz.length === 0) {
      return (
        <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-16">
          <div className="rounded-3xl border border-border bg-surface p-7 shadow-sm text-center space-y-5">
            <p className="text-sm text-ink-secondary">
              {locale === 'zh'
                ? '使用沙盒交互流转来探索本单元系统架构。'
                : 'Explore the interactive architecture preview in the sandbox.'}
            </p>
            <button
              type="button"
              onClick={() => setStepIndex(0)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              {locale === 'zh' ? '返回沙盒' : 'Review Sandbox'}
            </button>
          </div>
        </div>
      );
    }

    const q = unit.quiz[Math.min(questionIndex, unit.quiz.length - 1)];
    const chosen = selectedAnswers[q.id];
    const isCorrect = chosen === q.correctOptionId;
    const isLastQuestion = questionIndex >= unit.quiz.length - 1;

    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-14">
        <div className="rounded-3xl border border-border/80 bg-surface p-6 sm:p-8 shadow-md space-y-6">
          <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-accent shrink-0" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-accent">
                {locale === 'zh'
                  ? `快速检验 · 第 ${questionIndex + 1} / ${unit.quiz.length} 题`
                  : `Question ${questionIndex + 1} of ${unit.quiz.length}`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStepIndex(Math.max(0, unit.steps.length - 1))}
              className="text-xs font-semibold text-ink-secondary hover:text-ink cursor-pointer"
            >
              {locale === 'zh' ? '← 回到沙盒' : '← Review Sandbox'}
            </button>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-ink leading-snug">
            {q.prompt[locale]}
          </h2>

          <div className="space-y-2.5">
            {q.options.map((opt) => {
              const active = chosen === opt.id;
              const optCorrect = opt.id === q.correctOptionId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectOption(q.id, opt.id)}
                  className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm sm:text-base transition-all cursor-pointer ${
                    active
                      ? optCorrect
                        ? 'border-success bg-success/10 text-ink font-semibold ring-1 ring-success/30'
                        : 'border-danger bg-danger/10 text-ink ring-1 ring-danger/30'
                      : 'border-border/80 bg-canvas text-ink hover:border-accent/50 hover:bg-subtle/50'
                  }`}
                >
                  <span className="min-w-0 flex-1">{opt.text[locale]}</span>
                  {active && optCorrect && (
                    <CheckCircle2 className="h-5 w-5 text-success-ink shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {chosen && (
            <div
              className={`rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                isCorrect
                  ? 'bg-success/10 text-success-ink border border-success/30'
                  : 'bg-danger/10 text-danger-ink border border-danger/30'
              }`}
            >
              {q.explanation[locale]}
            </div>
          )}

          {isLastQuestion && allQuizCorrect && !allMissionsDone && (
            <div className="rounded-xl border border-spark/40 bg-spark/10 px-4 py-2.5 text-xs text-spark-ink font-medium">
              {locale === 'zh'
                ? '题目已答对！回到沙盒完成剩余动手任务后，即可领取通关奖励。'
                : 'Answers look great! Complete the remaining sandbox action to claim your unit XP.'}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (questionIndex > 0) {
                  setQuestionIndex(questionIndex - 1);
                } else {
                  setStepIndex(Math.max(0, unit.steps.length - 1));
                }
              }}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-border/80 bg-canvas px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{locale === 'zh' ? '上一题' : 'Back'}</span>
            </button>

            {!isLastQuestion ? (
              <button
                type="button"
                disabled={!isCorrect}
                onClick={() => setQuestionIndex(questionIndex + 1)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-40 cursor-pointer disabled:cursor-default transition-colors"
              >
                <span>{locale === 'zh' ? '下一题 →' : 'Next Question →'}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!allQuizCorrect || !allMissionsDone}
                onClick={handleFinishQuiz}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-success px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-40 cursor-pointer disabled:cursor-default transition-opacity"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{locale === 'zh' ? '完成并领奖 →' : 'Complete Unit →'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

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
                  onClick={() => goToStage(Math.min(mIdx, Math.max(0, unit.steps.length - 1)))}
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
    </div>
  );

  if (!hasAccess) {
    return (
      <div className="flex flex-col flex-1 min-w-0">
        {renderTopLessonBar()}
        <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-16 space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
            {blockReason === 'login_required' ? (
              <>
                <LoginGateCard
                  target={{
                    code: unit.code,
                    moduleSlug: unit.moduleSlug,
                    slug: unit.slug,
                    title: unit.title,
                  }}
                  locale={locale}
                />
                <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-border/70">
                  <Link
                    href="/learn/llms-101/tokenizer-context"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-subtle"
                  >
                    {locale === 'zh' ? '先试学 Unit 1.1 免费实验 →' : 'Try Unit 1.1 Free Trial →'}
                  </Link>
                  <Link
                    href="/learn"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-canvas px-5 py-2.5 text-sm font-semibold text-ink-secondary hover:text-ink hover:bg-subtle"
                  >
                    {locale === 'zh' ? '← 返回学习地图' : '← Back to Learning Map'}
                  </Link>
                </div>
              </>
            ) : (
              <>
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
                    {locale === 'zh' ? '浏览免费入门单元' : 'Explore Starter Labs'}
                  </Link>
                </div>
              </>
            )}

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

      {/* Mobile Compact Stage Stepper + 2-Tab Switcher (< lg) */}
      <div className="lg:hidden border-b border-border/80 bg-surface/85 px-4 py-2.5 space-y-2">
        <div className="md:hidden space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-ink truncate">
              <span className="font-mono text-accent mr-1.5">{unit.code}</span>
              {unit.title[locale]}
            </p>
            <span className="font-mono text-[11px] font-semibold text-ink-secondary shrink-0">
              {completedMissions.length}/{unit.missions.length}
            </span>
          </div>
          {renderStageStepper(true)}
        </div>

        {!isQuizStage && (
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border/80 bg-subtle p-1">
            <button
              type="button"
              onClick={() => setMobileTab('guide')}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                mobileTab === 'guide'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '学习指引' : 'Guide'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('sandbox')}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                mobileTab === 'sandbox'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '动手沙盒' : 'Sandbox'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content: Dedicated Centered Quiz Mode OR Progressive Split-Screen */}
      <div className="flex-1 min-w-0">
        {isQuizStage ? (
          renderCenteredQuizStage()
        ) : (
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div
                className={`lg:col-span-5 space-y-4 min-w-0 ${
                  mobileTab === 'sandbox' ? 'hidden lg:block' : ''
                }`}
              >
                {renderFocusedCoachCard()}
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
                  </div>
                )}

                <SimulatorFrame
                  title={unit.title[locale]}
                  locale={locale}
                  logEntry={logEntry}
                  fullSandbox={fullSandbox}
                  onToggleFullSandbox={() => setFullSandbox((v) => !v)}
                  onReset={handleResetDemo}
                >
                  <SimulatorComponent
                    locale={locale}
                    completedMissions={completedMissions}
                    activeMissionId={spotlightMissionId}
                    activeStepIndex={stepIndex}
                    showAllControls={fullSandbox}
                    onMissionComplete={handleMissionComplete}
                    onStateSummaryChange={setSandboxSummary}
                    onLogChange={setLogEntry}
                    resetSignal={resetSignal}
                  />
                </SimulatorFrame>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Action Bar (Steps 1-3) */}
      {!isQuizStage && (
        <div className="sticky bottom-0 z-30 border-t border-border/80 bg-surface/95 backdrop-blur-md px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => goToStage(Math.max(0, stepIndex - 1))}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border/80 bg-canvas px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle disabled:opacity-40 cursor-pointer disabled:cursor-default shrink-0"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{locale === 'zh' ? '上一步' : 'Back'}</span>
            </button>

            <p className="hidden sm:block text-xs font-medium text-center truncate px-2">
              {activeMissionDone ? (
                <span className="text-success-ink font-semibold">
                  {locale === 'zh' ? '✓ 本步已完成，可以继续！' : '✓ Step ready!'}
                </span>
              ) : (
                <span className="text-ink-secondary">
                  {locale === 'zh'
                    ? '在沙盒完成上方高亮操作即可继续'
                    : 'Complete the highlighted action above'}
                </span>
              )}
            </p>

            <button
              type="button"
              onClick={goToNextStep}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer shrink-0 ${
                activeMissionDone
                  ? 'bg-accent text-white shadow-sm hover:bg-accent-hover'
                  : 'border border-accent/35 bg-accent/10 text-accent hover:bg-accent/20'
              }`}
            >
              <span>
                {stepIndex < unit.steps.length - 1
                  ? locale === 'zh'
                    ? '下一步 →'
                    : 'Next Step →'
                  : locale === 'zh'
                  ? '开始快测 →'
                  : 'Start Quick Check →'}
              </span>
            </button>
          </div>
        </div>
      )}

      <LoginRequiredModal
        target={loginGateTarget}
        locale={locale}
        onClose={() => setLoginGateTarget(null)}
      />

      {/* Friendly Context-Aware AI Bot Tutor Drawer */}
      <AiTutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        locale={locale}
        moduleTitle={mod?.title[locale] ?? unit.moduleSlug}
        unitCode={unit.code}
        unitTitle={unit.title[locale]}
        activeStepHeading={currentStep?.heading[locale]}
        activeMissionLabel={activeMission?.label[locale]}
        sandboxSummary={sandboxSummary}
        inQuizMode={isQuizStage}
      />
    </div>
  );
}