'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { AlertCircle, ArrowRight, Lock, Mail } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';

export default function LoginPage() {
  const { locale } = useLocale();
  const router = useRouter();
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
      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });
      if (res?.error) {
        setError(
          locale === 'zh'
            ? '邮箱或密码不正确（若尚未配置数据库，请继续使用访客模式）。'
            : 'Invalid email or password.'
        );
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError(locale === 'zh' ? '登录失败，请稍后重试。' : 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            {locale === 'zh' ? '登录 LiteLearn' : 'Sign in to LiteLearn'}
          </h1>
          <p className="text-sm text-ink-secondary">
            {locale === 'zh'
              ? '登录后将自动合并你在本地试学获得的经验值与进度。'
              : 'Your Guest Mode progress and XP merge automatically when you sign in.'}
          </p>
        </div>

        {!dbConfigured && (
          <div className="rounded-xl border border-spark/40 bg-spark/10 p-3.5 text-xs text-ink leading-relaxed">
            {locale === 'zh'
              ? '当前本地环境尚未配置 DATABASE_URL。你仍可无需登录直接体验第 1.1 单元。'
              : 'DATABASE_URL is not configured locally yet. You can still explore Unit 1.1 in Guest Mode.'}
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
                {locale === 'zh' ? '使用 Google 账号继续' : 'Continue with Google'}
              </span>
            </button>
            <div className="relative text-center text-xs text-ink-secondary">
              <span className="bg-surface px-2 relative z-10">
                {locale === 'zh' ? '或使用邮箱密码' : 'or with email'}
              </span>
              <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-semibold text-ink">
              {locale === 'zh' ? '邮箱' : 'Email'}
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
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
            <label htmlFor="login-password" className="block text-xs font-semibold text-ink">
              {locale === 'zh' ? '密码' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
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
                  ? '正在登录…'
                  : 'Signing in…'
                : locale === 'zh'
                ? '登录'
                : 'Sign In'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-xs text-ink-secondary">
          {locale === 'zh' ? '还没有账号？' : "Don't have an account?"}{' '}
          <Link href="/signup" className="font-semibold text-accent hover:underline">
            {locale === 'zh' ? '免费注册' : 'Create one free'}
          </Link>
        </p>
      </div>
    </div>
  );
}