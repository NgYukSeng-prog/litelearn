'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Lock,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { Locale } from '@/curriculum/types';
import { useAuthState } from '@/components/providers/AuthStateContext';
import { LiteLearnLogo } from '@/components/brand/LiteLearnLogo';
import {
  TUTOR_MAX_MESSAGE_CHARS,
  buildTutorStarterChips,
  type TutorHistoryTurn,
} from '@/lib/tutor/promptBuilder';
import { getDailyTutorLimit } from '@/lib/entitlements';

export interface AiTutorDrawerProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  moduleTitle: string;
  unitCode: string;
  unitTitle: string;
  activeStepHeading?: string;
  activeMissionLabel?: string;
  sandboxSummary: string;
  inQuizMode?: boolean;
}

interface QuotaState {
  used: number;
  limit: number;
  remaining: number;
  configured?: boolean;
}

export function AiTutorDrawer({
  open,
  onClose,
  locale,
  moduleTitle,
  unitCode,
  unitTitle,
  activeStepHeading,
  activeMissionLabel,
  sandboxSummary,
  inQuizMode = false,
}: AiTutorDrawerProps) {
  const { status, user, isStaticPreview } = useAuthState();
  const isAuthenticated = !isStaticPreview && status === 'authenticated' && Boolean(user);

  const defaultLimit = getDailyTutorLimit(user?.effectiveTier ?? 'free');
  const [quota, setQuota] = useState<QuotaState>({
    used: 0,
    limit: defaultLimit,
    remaining: defaultLimit,
    configured: true,
  });
  const [messages, setMessages] = useState<TutorHistoryTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState<{
    message: string;
    upgrade?: boolean;
  } | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const starterChips = useMemo(
    () =>
      buildTutorStarterChips({
        locale,
        unitTitle,
        activeStepHeading,
        activeMissionLabel,
        inQuizMode,
      }),
    [locale, unitTitle, activeStepHeading, activeMissionLabel, inQuizMode]
  );

  // Refresh live quota when signed-in user opens the drawer
  useEffect(() => {
    if (!open || !isAuthenticated) return;
    let cancelled = false;

    fetch('/api/tutor', { method: 'GET', cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as {
          used?: number;
          limit?: number;
          remaining?: number;
          configured?: boolean;
        };
      })
      .then((data) => {
        if (cancelled || !data) return;
        if (
          typeof data.used === 'number' &&
          typeof data.limit === 'number' &&
          typeof data.remaining === 'number'
        ) {
          setQuota({
            used: data.used,
            limit: data.limit,
            remaining: data.remaining,
            configured: data.configured ?? true,
          });
        }
      })
      .catch(() => {
        // Silent fallback to session default quota
      });

    return () => {
      cancelled = true;
    };
  }, [open, isAuthenticated]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages, sending]);

  if (!open) return null;

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending || trimmed.length > TUTOR_MAX_MESSAGE_CHARS) return;

    setErrorBanner(null);
    const nextHistory = [...messages];
    const userTurn: TutorHistoryTurn = { role: 'user', content: trimmed };
    setMessages([...nextHistory, userTurn]);
    setDraft('');
    setSending(true);

    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          message: trimmed,
          history: nextHistory.slice(-6),
          context: {
            locale,
            moduleTitle,
            unitCode,
            unitTitle,
            activeStepHeading,
            activeMissionLabel,
            sandboxStateSummary: sandboxSummary,
            inQuizMode,
          },
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        reply?: string;
        used?: number;
        limit?: number;
        remaining?: number;
        error?: string;
        message?: string;
        upgradeRequired?: boolean;
      };

      if (!response.ok || !payload.reply) {
        if (response.status === 429) {
          setQuota((prev) => ({
            ...prev,
            used: payload.used ?? prev.limit,
            limit: payload.limit ?? prev.limit,
            remaining: 0,
          }));
          setErrorBanner({
            message:
              locale === 'zh'
                ? '今日 AI 导师次数已用完。升级终身版或 Pro 版可解锁更多每日提问额度。'
                : 'Daily AI Tutor limit reached. Upgrade to Lifetime or Pro for higher daily limits.',
            upgrade: true,
          });
        } else if (response.status === 503) {
          setErrorBanner({
            message:
              locale === 'zh'
                ? '当前环境尚未配置服务端 Gemini API 密钥或数据库，暂未扣除你的额度。'
                : 'Server Gemini API key or database is not configured in this environment yet. No quota was used.',
          });
        } else {
          setErrorBanner({
            message:
              payload.message ||
              (locale === 'zh'
                ? 'AI 导师暂时不可用，已自动退回本次额度。'
                : 'AI Tutor could not answer right now. Your quota was refunded.'),
          });
        }
        // Keep history clean if assistant did not reply
        setMessages(nextHistory);
        return;
      }

      setMessages([...nextHistory, userTurn, { role: 'assistant', content: payload.reply }]);
      if (
        typeof payload.used === 'number' &&
        typeof payload.limit === 'number' &&
        typeof payload.remaining === 'number'
      ) {
        setQuota({
          used: payload.used,
          limit: payload.limit,
          remaining: payload.remaining,
          configured: true,
        });
      }
    } catch {
      setMessages(nextHistory);
      setErrorBanner({
        message:
          locale === 'zh'
            ? '网络连接异常，请稍后再试。'
            : 'Network error while contacting AI Tutor. Please try again.',
      });
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(draft);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'zh' ? 'LiteLearn AI 导师' : 'LiteLearn AI Tutor'}
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end"
    >
      {/* Lightweight backdrop without heavy blur */}
      <div
        className="fixed inset-0 bg-ink/45"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full max-h-[90dvh] sm:max-h-full sm:h-full sm:max-w-md flex-col rounded-t-3xl sm:rounded-none border-t sm:border-t-0 sm:border-l border-border bg-surface shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 sm:px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <LiteLearnLogo iconOnly size="sm" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-ink truncate">
                {locale === 'zh' ? 'LiteLearn AI 导师' : 'LiteLearn AI Tutor'}
              </h2>
              <p className="text-[11px] font-mono text-ink-secondary truncate">
                {isAuthenticated
                  ? locale === 'zh'
                    ? `今日剩余 ${quota.remaining} / ${quota.limit} 次`
                    : `${quota.remaining} / ${quota.limit} remaining today`
                  : locale === 'zh'
                  ? '免费账号每日 5 次 · 终身 40 · Pro 100'
                  : '5/day Free · 40/day Lifetime · 100/day Pro'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'zh' ? '关闭 AI 导师' : 'Close AI Tutor'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live Sandbox Context Pill */}
        <div className="border-b border-border/70 bg-canvas px-4 sm:px-5 py-2.5 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-accent">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>
              {locale === 'zh' ? '当前沙盒上下文' : 'Live Context'} · {unitCode}
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-ink-secondary break-words line-clamp-2">
            {sandboxSummary || `${unitTitle}${activeStepHeading ? ` — ${activeStepHeading}` : ''}`}
          </p>
        </div>

        {/* Body */}
        {!isAuthenticated ? (
          <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-5 space-y-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="rounded-2xl border border-accent/25 bg-accent/5 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {isStaticPreview
                    ? locale === 'zh'
                      ? '静态预览模式说明'
                      : 'Interactive Preview Mode'
                    : locale === 'zh'
                    ? '免费登录后即可提问'
                    : 'Sign In Free to Ask'}
                </span>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {isStaticPreview
                  ? locale === 'zh'
                    ? '当前浏览的是 GitHub Pages 静态前端预览。完整部署版本由服务端 Next.js + Gemini 驱动，能实时读取你右侧的沙盒状态并用中英文解答。'
                    : 'You are viewing the static frontend preview on GitHub Pages. In the full app, /api/tutor reads your live sandbox state via Gemini on the server.'
                  : locale === 'zh'
                  ? '为了保护每位同学的每日 Gemini 提问额度（免费版 5 次/天，终身版 40 次/天，Pro 100 次/天），请先免费登录再向 AI 导师提问。'
                  : 'Sign in with a free account to protect daily Gemini API quotas (5/day Free, 40/day Lifetime, 100/day Pro) and ask unlimited context-aware questions up to your tier cap.'}
              </p>
            </div>

            {/* Sample Preview Exchange */}
            <div className="rounded-2xl border border-border bg-subtle/40 p-4 space-y-3">
              <p className="text-[11px] font-mono font-bold uppercase text-ink-secondary">
                {locale === 'zh' ? '示例对话预览' : 'Sample Tutor Exchange'}
              </p>
              <div className="rounded-xl bg-accent text-white px-3.5 py-2.5 text-xs sm:text-sm ml-6">
                {starterChips[0]}
              </div>
              <div className="flex items-start gap-2.5 mr-4">
                <LiteLearnLogo iconOnly size="sm" className="shrink-0 mt-0.5" />
                <div className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs sm:text-sm text-ink leading-relaxed">
                  {locale === 'zh'
                    ? `我看到你正在体验「${unitTitle}」(${sandboxSummary ? sandboxSummary.slice(0, 60) : unitCode})。可以先按上方蓝色高亮按钮操作一次，观察底部“发生了什么”的状态变化！`
                    : `I can see you are exploring "${unitTitle}" (${sandboxSummary ? sandboxSummary.slice(0, 60) : unitCode}). Try triggering the highlighted control on the right and watch the "What just happened?" strip update!`}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              {!isStaticPreview ? (
                <Link
                  href="/login"
                  onClick={onClose}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
                >
                  <span>{locale === 'zh' ? '免费登录启用 AI 导师' : 'Sign In Free →'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/pricing"
                  onClick={onClose}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
                >
                  <span>{locale === 'zh' ? '查看套餐与每日配额' : 'View Plans & Daily Quotas'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-subtle px-4 py-2.5 text-sm font-semibold text-ink hover:bg-subtle/80 cursor-pointer"
              >
                {locale === 'zh' ? '继续在沙盒中实验' : 'Keep Exploring Sandbox'}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Conversation Feed */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3">
              {messages.length === 0 ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-2.5">
                    <LiteLearnLogo iconOnly size="sm" className="shrink-0 mt-0.5" />
                    <div className="rounded-2xl border border-border bg-canvas px-4 py-3 text-sm text-ink leading-relaxed">
                      {locale === 'zh'
                        ? `嗨！我已经同步了你当前在「${unitTitle}」的进度。卡住了可以直接问我，或点击下方快捷问题：`
                        : `Hi! I can see your live state in "${unitTitle}". Ask me anything in English or 中文, or tap a starter prompt below:`}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-1">
                    {starterChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        disabled={sending || quota.remaining <= 0}
                        onClick={() => void sendQuestion(chip)}
                        className="min-h-[44px] w-full text-left rounded-xl border border-border bg-subtle/60 hover:bg-subtle hover:border-accent/40 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-ink transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((turn, idx) =>
                  turn.role === 'user' ? (
                    <div key={idx} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl bg-accent px-4 py-2.5 text-sm text-white leading-relaxed whitespace-pre-wrap">
                        {turn.content}
                      </div>
                    </div>
                  ) : (
                    <div key={idx} className="flex items-start gap-2.5">
                      <LiteLearnLogo iconOnly size="sm" className="shrink-0 mt-0.5" />
                      <div className="max-w-[85%] rounded-2xl border border-border bg-canvas px-4 py-2.5 text-sm text-ink leading-relaxed whitespace-pre-wrap">
                        {turn.content}
                      </div>
                    </div>
                  )
                )
              )}

              {sending && (
                <div className="flex items-start gap-2.5">
                  <LiteLearnLogo iconOnly size="sm" className="shrink-0 mt-0.5" />
                  <div className="rounded-2xl border border-border bg-canvas px-4 py-2.5 text-xs font-mono text-ink-secondary">
                    {locale === 'zh' ? 'AI 导师正在结合你的沙盒状态思考…' : 'Thinking with your sandbox state…'}
                  </div>
                </div>
              )}

              {errorBanner && (
                <div className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-xs sm:text-sm text-danger space-y-2">
                  <p>{errorBanner.message}</p>
                  {errorBanner.upgrade && (
                    <Link
                      href="/pricing"
                      onClick={onClose}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <span>{locale === 'zh' ? '查看升级方案 →' : 'Upgrade Plan →'}</span>
                    </Link>
                  )}
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-border bg-surface px-4 sm:px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2 shrink-0"
            >
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={draft}
                  maxLength={TUTOR_MAX_MESSAGE_CHARS}
                  onChange={(e) => setDraft(e.target.value)}
                  disabled={sending || quota.remaining <= 0}
                  placeholder={
                    quota.remaining <= 0
                      ? locale === 'zh'
                        ? '今日额度已用完，请明天再来或升级方案'
                        : 'Daily quota reached — upgrade or return tomorrow'
                      : locale === 'zh'
                      ? '输入问题（支持中文或 English）…'
                      : 'Ask a question in English or 中文…'
                  }
                  className="min-h-[44px] flex-1 resize-none rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-[16px] text-ink placeholder:text-ink-secondary focus:border-accent focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={sending || quota.remaining <= 0 || draft.trim().length === 0}
                  aria-label={locale === 'zh' ? '发送问题' : 'Send question'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-accent px-3.5 text-white hover:bg-accent-hover disabled:opacity-45 cursor-pointer disabled:cursor-default shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-ink-secondary">
                <span>
                  {quota.remaining} / {quota.limit}{' '}
                  {locale === 'zh' ? '次剩余' : 'left today'}
                </span>
                <span>
                  {draft.length} / {TUTOR_MAX_MESSAGE_CHARS}
                </span>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}