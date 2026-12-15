'use client';

import React from 'react';
import { Globe, Moon, Sun } from 'lucide-react';
import type { Locale } from '@/curriculum/types';

interface PreferencesTabProps {
  locale: Locale;
  onSelectLocale: (next: Locale) => void;
  theme: 'light' | 'dark';
  onSelectTheme: (next: 'light' | 'dark') => void;
  reducedMotion: boolean;
  onToggleReducedMotion: (next: boolean) => void;
}

export function PreferencesTab({
  locale,
  onSelectLocale,
  theme,
  onSelectTheme,
  reducedMotion,
  onToggleReducedMotion,
}: PreferencesTabProps) {
  return (
    <div className="w-full space-y-6">
      <section className="w-full rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-xs space-y-5">
        <h2 className="text-lg font-bold text-ink">
          {locale === 'zh' ? '界面与学习偏好' : 'App Preferences'}
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 pb-4">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Globe className="h-4 w-4 text-accent" />
              <span>{locale === 'zh' ? '显示语言' : 'Language'}</span>
            </div>
            <p className="text-xs text-ink-secondary">
              {locale === 'zh'
                ? '实时切换界面、全部 18 个沙盒与 AI 导师回答语言。'
                : 'Switches UI, all 18 simulators, and AI Tutor replies instantly.'}
            </p>
          </div>
          <div className="inline-flex shrink-0 rounded-xl border border-border bg-subtle p-1">
            <button
              type="button"
              onClick={() => onSelectLocale('en')}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer ${
                locale === 'en'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              English (Default)
            </button>
            <button
              type="button"
              onClick={() => onSelectLocale('zh')}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer ${
                locale === 'zh'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              简体中文
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 pb-4">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              {theme === 'dark' ? (
                <Moon className="h-4 w-4 text-spark" />
              ) : (
                <Sun className="h-4 w-4 text-accent" />
              )}
              <span>{locale === 'zh' ? '颜色主题' : 'Theme Mode'}</span>
            </div>
            <p className="text-xs text-ink-secondary">
              {locale === 'zh'
                ? '浅色暖白实验室或深邃护眼夜间模式。'
                : 'Warm Illuminated Studio light or high-contrast dark mode.'}
            </p>
          </div>
          <div className="inline-flex shrink-0 rounded-xl border border-border bg-subtle p-1">
            <button
              type="button"
              onClick={() => onSelectTheme('light')}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer ${
                theme === 'light'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {locale === 'zh' ? '浅色' : 'Light'}
            </button>
            <button
              type="button"
              onClick={() => onSelectTheme('dark')}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer ${
                theme === 'dark'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {locale === 'zh' ? '深色' : 'Dark'}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-sm font-semibold text-ink">
              {locale === 'zh' ? '减弱动态效果' : 'Reduced Motion'}
            </p>
            <p className="text-xs text-ink-secondary">
              {locale === 'zh'
                ? '关闭数据流、头像动效和沙盒过渡动画，降低视觉疲劳。'
                : 'Pauses avatar animations and Framer Motion packet animations.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            onClick={() => onToggleReducedMotion(!reducedMotion)}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
              reducedMotion
                ? 'border-accent bg-accent text-white'
                : 'border-border bg-subtle text-ink'
            }`}
          >
            <span>
              {reducedMotion
                ? locale === 'zh'
                  ? '已开启减弱动画'
                  : 'On (Reduced)'
                : locale === 'zh'
                ? '默认跟随系统'
                : 'Off (Follow OS)'}
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}