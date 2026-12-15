'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Lock, Mail, Sparkles, UserPlus, X } from 'lucide-react';
import type { Locale, LocalizedText } from '@/i18n/types';
import { useAuthState } from '@/components/providers/AuthStateContext';

export interface LoginGateTarget {
  code: string;
  moduleSlug: string;
  slug: string;
  title: LocalizedText;
}

export function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function LoginGateCard({
  target,
  locale,
  onClose,
}: {
  target: LoginGateTarget;
  locale: Locale;
  onClose?: () => void;
}) {
  const { isStaticPreview } = useAuthState();
  const [staticNotice, setStaticNotice] = useState(false);

  const callbackUrl = `/learn/${target.moduleSlug}/${target.slug}`;
  const isUnit12 = target.code === '1.2';

  const heading = isUnit12
    ? locale === 'zh'
      ? '登录后继续学习第 1.2 单元'
      : 'Sign in to Continue to Unit 1.2'
    : locale === 'zh'
    ? `登录即可解锁第 ${target.code} 单元`
    : `Sign in to Unlock Unit ${target.code}`;

  const bodyText =
    locale === 'zh'
      ? '第 1.1 单元可免登录直接试玩。免费注册或使用 Google 登录一次，即可解锁 1.2–4.1 全部 7 个免费入门实验、跨设备保存 XP 并启用 AI 导师！'
      : 'Unit 1.1 is open with no account required. Sign in free once to unlock Units 1.2–4.1 (7 starter labs), sync your XP across devices, and activate the AI Tutor.';

  const handleGoogleLogin = () => {
    if (isStaticPreview) {
      setStaticNotice(true);
      return;
    }
    void signIn('google', { callbackUrl });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/12 px-3 py-1 text-xs font-bold text-accent">
          <Lock className="h-3.5 w-3.5" />
          <span>
            {locale === 'zh'
              ? `需要免费登录 · Unit ${target.code}`
              : `Free Sign-In Required · Unit ${target.code}`}
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'zh' ? '关闭弹窗' : 'Close dialog'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="space-y-2">
        <h2
          id="login-required-modal-title"
          className="text-xl sm:text-2xl font-extrabold text-ink leading-snug"
        >
          {heading}
        </h2>
        <p className="text-xs font-semibold text-ink">
          {target.title[locale]}
        </p>
        <p className="text-sm text-ink-secondary leading-relaxed">{bodyText}</p>
      </div>

      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-bold text-ink shadow-xs hover:bg-subtle transition-colors cursor-pointer"
        >
          <GoogleMark />
          <span>
            {locale === 'zh' ? '使用 Google 继续' : 'Continue with Google'}
          </span>
        </button>

        {staticNotice && (
          <p className="rounded-xl border border-spark/40 bg-spark/10 p-3 text-xs text-ink leading-relaxed">
            {locale === 'zh'
              ? '当前是 GitHub Pages 静态前端预览，请在完整部署站点（如 Vercel）使用 Google 登录。'
              : 'You are viewing the static GitHub Pages preview. Sign in on the full deployed app (Vercel) to authenticate with Google.'}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
            onClick={onClose}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            <Mail className="h-4 w-4" />
            <span>{locale === 'zh' ? '邮箱登录' : 'Email Sign In'}</span>
          </Link>
          <Link
            href={`/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`}
            onClick={onClose}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:bg-subtle transition-colors"
          >
            <UserPlus className="h-4 w-4 text-accent" />
            <span>{locale === 'zh' ? '免费注册' : 'Create Free Account'}</span>
          </Link>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-ink-secondary">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-spark-ink shrink-0" />
          <span>
            {locale === 'zh'
              ? '已获 XP 将在登录后自动同步保存'
              : 'Your Unit 1.1 XP syncs automatically on sign-in'}
          </span>
        </span>
      </div>
    </div>
  );
}

export function LoginRequiredModal({
  target,
  locale,
  onClose,
}: {
  target: LoginGateTarget | null;
  locale: Locale;
  onClose: () => void;
}) {
  if (!target) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-required-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-ink/45"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 sm:p-7 shadow-2xl">
        <LoginGateCard target={target} locale={locale} onClose={onClose} />
      </div>
    </div>
  );
}