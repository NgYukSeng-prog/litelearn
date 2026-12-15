'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { AlertCircle, ArrowRight, Lock, Mail, User } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';

export default function SignupPage() {
  const { locale } = useLocale();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [dbConfigured, setDbConfigured] = useState(true);
  const [callbackUrl, setCallbackUrl] = useState('/');

  useEffect(() => {
    try {
      const raw = new URLSearchParams(window.location.search).get('callbackUrl') || '/';
      if (raw.startsWith('/') && !raw.startsWith('//')) setCallbackUrl(raw);
    } catch {}
  }, []);

  useEffect(() => {
    fetch('/api/auth/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { googleEnabled?: boolean; dbConfigured?: boolean } | null) => {
        if (data) {
          setGoogleEnabled(Boolean(data.googleEnabled));
          setDbConfigured(Boolean(data.dbConfigured));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          preferredLocale: locale,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }

      const loginRes = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });
      if (loginRes?.error) {
        router.push('/login');
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError(locale === 'zh' ? '注册失败，请稍后重试。' : 'Sign-up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            {locale === 'zh' ? '创建免费账号' : 'Create your free account'}
          </h1>
          <p className="text-sm text-ink-secondary">
            {locale === 'zh'
              ? '保存云端学习档案、解锁每日 5 次上下文 AI 导师问答，并保留本地试学进度。'
              : 'Sync your XP across devices, unlock 5 daily AI Tutor questions, and keep your Guest Mode progress.'}
          </p>
        </div>

        {!dbConfigured && (
          <div className="rounded-xl border border-spark/40 bg-spark/10 p-3.5 text-xs text-ink leading-relaxed">
            {locale === 'zh'
              ? '当前本地尚未配置 DATABASE_URL，请先免登录试玩第 1.1 单元。'
              : 'DATABASE_URL is not configured locally yet—try Unit 1.1 in Guest Mode anytime.'}
          </div>
        )}

        {googleEnabled && (
          <>
            <button
              type="button"
              onClick={() => void signIn('google', { callbackUrl })}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:bg-subtle transition-colors cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/></svg>
              <span>
                {locale === 'zh' ? '使用 Google 快速注册' : 'Continue with Google'}
              </span>
            </button>
            <div className="relative text-center text-xs text-ink-secondary">
              <span className="bg-surface px-2 relative z-10">
                {locale === 'zh' ? '或邮箱注册' : 'or sign up with email'}
              </span>
              <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="signup-name" className="block text-xs font-semibold text-ink">
              {locale === 'zh' ? '昵称' : 'Display Name'}
            </label>
            <div className="relative">
              <User className="h-4 w-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={locale === 'zh' ? '例如：Alex / 小明' : 'Alex Chen'}
                className="min-h-[44px] w-full rounded-xl border border-border bg-canvas pl-10 pr-3.5 py-2 text-ink placeholder:text-ink-secondary/60 focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-email" className="block text-xs font-semibold text-ink">
              {locale === 'zh' ? '邮箱' : 'Email'}
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signup-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[44px] w-full rounded-xl border border-border bg-canvas pl-10 pr-3.5 py-2 text-ink placeholder:text-ink-secondary/60 focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-password" className="block text-xs font-semibold text-ink">
              {locale === 'zh' ? '密码（至少 8 位）' : 'Password (min 8 characters)'}
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signup-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-[44px] w-full rounded-xl border border-border bg-canvas pl-10 pr-3.5 py-2 text-ink placeholder:text-ink-secondary/60 focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-danger-ink">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50 transition-colors cursor-pointer"
          >
            <span>
              {loading
                ? locale === 'zh'
                  ? '正在创建…'
                  : 'Creating account…'
                : locale === 'zh'
                ? '免费注册'
                : 'Create Free Account'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-xs text-ink-secondary">
          {locale === 'zh' ? '已有账号？' : 'Already have an account?'}{' '}
          <Link href="/login" className="font-semibold text-accent hover:underline">
            {locale === 'zh' ? '立即登录' : 'Sign in'}
          </Link>
        </p>
      </div>
    </div>
  );
}