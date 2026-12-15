'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogIn, LogOut, Menu, Moon, Settings, Sun, X, ArrowRight } from 'lucide-react';
import { AnimatedAvatar } from '@/components/brand/AnimatedAvatar';
import { useAvatarAnimation } from '@/components/providers/AvatarPrefProvider';
import { LiteLearnLogo } from '@/components/brand/LiteLearnLogo';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuthState } from '@/components/providers/AuthStateContext';

export function AppNavbar() {
  const { locale, setLocale, t } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const { status, user, isStaticPreview, logout } = useAuthState();
  const { avatarAnimation } = useAvatarAnimation();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLessonWorkspace = /^\/learn\/[^/]+\/[^/]+\/?$/.test(pathname ?? '');

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  if (isLessonWorkspace) return null;

  const navLinks = [
    { href: '/learn', label: t(UI_COPY.nav.learningMap) },
    { href: '/pricing', label: t(UI_COPY.nav.pricing) },
    { href: '/about', label: t(UI_COPY.nav.about) },
  ];

  const isSignedIn = status === 'authenticated' && user !== null;
  const loginLabel = locale === 'zh' ? '登录' : 'Log In';
  const signOutLabel = locale === 'zh' ? '退出' : 'Sign Out';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/92 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 lg:px-8 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
        {/* Left: Brand Logo */}
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          aria-label="LiteLearn Home"
        >
          <LiteLearnLogo />
        </Link>

        {/* Center: Desktop Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-1 text-sm font-medium"
        >
          {navLinks.map((item) => {
            const active =
              item.href !== '/learn' ? pathname === item.href : pathname.startsWith('/learn') && pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-[44px] items-center px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  active
                    ? 'bg-accent/10 text-accent font-semibold'
                    : 'text-ink-secondary hover:text-ink hover:bg-subtle'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Locale Switcher + Theme + Auth/CTA + Mobile Hamburger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Compact EN | 中文 Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full border border-border bg-subtle p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              className={`min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3 py-1 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
                locale === 'en'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('zh')}
              aria-pressed={locale === 'zh'}
              className={`min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3 py-1 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
                locale === 'zh'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              中文
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark'
                ? t(UI_COPY.nav.themeDark)
                : t(UI_COPY.nav.themeLight)
            }
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary hover:text-ink hover:bg-subtle transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-spark" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <Link
            href="/settings"
            aria-label={locale === 'zh' ? '设置' : 'Settings'}
            title={locale === 'zh' ? '设置与偏好' : 'Settings & Preferences'}
            className="hidden md:inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary hover:text-ink hover:bg-subtle transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Settings className="h-4 w-4" />
          </Link>

          {isSignedIn ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <Link
                href="/settings"
                aria-label={locale === 'zh' ? '账户与设置' : 'Account & Settings'}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-subtle hover:border-accent/45 px-3 py-1.5 text-xs font-semibold text-ink max-w-[190px] transition-colors"
              >
                <AnimatedAvatar name={user.name || user.email} image={user.image} animation={avatarAnimation} size="xs" />
                <span className="truncate">{user.name || user.email}</span>
                <span className="rounded bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] uppercase text-accent shrink-0">
                  {user.effectiveTier === 'owner_testing' ? 'OWNER' : user.effectiveTier}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                aria-label={signOutLabel}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary hover:text-ink hover:bg-subtle transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5">
              {!isStaticPreview && (
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold text-ink hover:bg-subtle transition-colors whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5 text-accent" />
                  <span>{loginLabel}</span>
                </Link>
              )}
              <Link
                href="/learn/llms-101/tokenizer-context"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-white hover:bg-accent-hover transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span>{t(UI_COPY.nav.startFree)}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen ? t(UI_COPY.nav.menuClose) : t(UI_COPY.nav.menuOpen)
            }
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-ink hover:bg-subtle transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer + Backdrop Tap-to-Dismiss */}
      {mobileOpen && (
        <div className="md:hidden">
          <div
            className="fixed inset-0 top-[calc(4rem+env(safe-area-inset-top))] z-30 bg-ink/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <nav
            aria-label="Mobile Navigation"
            className="fixed left-0 right-0 top-[calc(4rem+env(safe-area-inset-top))] z-40 border-b border-border bg-surface px-4 py-4 shadow-lg pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            <div className="flex flex-col gap-1.5">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 text-ink-secondary" />
                </Link>
              ))}
              <Link
                href="/settings"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink hover:bg-subtle"
              >
                <span className="inline-flex items-center gap-2">
                  <Settings className="h-4 w-4 text-accent" />
                  <span>{locale === 'zh' ? '设置与套餐' : 'Settings & Plan'}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-ink-secondary" />
              </Link>
              <Link
                href="/support"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink"
              >
                <span>{t(UI_COPY.nav.support)}</span>
                <ArrowRight className="h-4 w-4 text-ink-secondary" />
              </Link>

              <div className="pt-2 mt-1 border-t border-border space-y-2">
                {isSignedIn ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void logout();
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-subtle px-4 py-2.5 text-sm font-semibold text-ink"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{signOutLabel}</span>
                  </button>
                ) : (
                  <>
                    {!isStaticPreview && (
                      <Link
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-subtle"
                      >
                        <LogIn className="h-4 w-4 text-accent" />
                        <span>{loginLabel}</span>
                      </Link>
                    )}
                    <Link
                      href="/learn/llms-101/tokenizer-context"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
                    >
                      <span>{t(UI_COPY.hero.ctaPrimary)}</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}