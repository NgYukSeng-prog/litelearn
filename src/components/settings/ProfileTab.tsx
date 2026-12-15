'use client';

import React from 'react';
import Link from 'next/link';
import { Award, Check, Sparkles } from 'lucide-react';
import type { Locale } from '@/curriculum/types';
import { AnimatedAvatar } from '@/components/brand/AnimatedAvatar';
import {
  AVATAR_ANIMATION_OPTIONS,
  type AvatarAnimationStyle,
} from '@/lib/avatar/animations';

interface ProfileTabProps {
  locale: Locale;
  displayName: string;
  setDisplayName: (next: string) => void;
  accountEmail: string;
  accountImage?: string | null;
  avatarAnimation: AvatarAnimationStyle;
  onSelectAvatarAnimation: (next: AvatarAnimationStyle) => void;
  isSignedIn: boolean;
  isStaticPreview: boolean;
  savingName: boolean;
  nameFeedback: { type: 'ok' | 'err'; text: string } | null;
  onSaveName: (e: React.FormEvent) => void;
  capstoneDone: boolean;
  certificateCode: string;
}

export function ProfileTab({
  locale,
  displayName,
  setDisplayName,
  accountEmail,
  accountImage,
  avatarAnimation,
  onSelectAvatarAnimation,
  isSignedIn,
  isStaticPreview,
  savingName,
  nameFeedback,
  onSaveName,
  capstoneDone,
  certificateCode,
}: ProfileTabProps) {
  return (
    <div className="w-full space-y-6">
      <section className="w-full rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-border/70 pb-5">
          <AnimatedAvatar
            name={displayName}
            image={accountImage}
            animation={avatarAnimation}
            size="lg"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-ink truncate">
              {displayName}
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary truncate">
              {accountEmail ||
                (locale === 'zh'
                  ? '本地访客进度保存于此浏览器'
                  : 'Guest progress stored locally in this browser')}
            </p>
          </div>
        </div>

        <form onSubmit={onSaveName} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-display-name"
              className="block text-sm font-semibold text-ink"
            >
              {locale === 'zh' ? '显示昵称' : 'Display Name'}
            </label>
            <input
              id="settings-display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              disabled={!isSignedIn || savingName}
              maxLength={80}
              className="min-h-[44px] w-full sm:max-w-md rounded-xl border border-border bg-canvas px-3.5 py-2 text-[16px] text-ink focus:border-accent focus:outline-none disabled:opacity-65"
            />
            {!isSignedIn && (
              <p className="text-xs text-ink-secondary">
                {locale === 'zh'
                  ? '登录后可将昵称、头像动效和学习进度跨设备同步至 NeonDB。'
                  : 'Sign in free to sync your display name, avatar animation, and progress across devices.'}
              </p>
            )}
          </div>

          {nameFeedback && (
            <p
              className={`text-xs font-medium ${
                nameFeedback.type === 'ok' ? 'text-success-ink' : 'text-danger'
              }`}
            >
              {nameFeedback.text}
            </p>
          )}

          {isSignedIn ? (
            <button
              type="submit"
              disabled={savingName || displayName.trim().length === 0}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>
                {savingName
                  ? locale === 'zh'
                    ? '保存中…'
                    : 'Saving…'
                  : locale === 'zh'
                  ? '保存昵称'
                  : 'Save Display Name'}
              </span>
            </button>
          ) : (
            !isStaticPreview && (
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
              >
                <span>{locale === 'zh' ? '免费登录同步账号 →' : 'Sign In Free →'}</span>
              </Link>
            )
          )}
        </form>

        {/* Profile Picture Animation Selector */}
        <div className="border-t border-border/70 pt-6 space-y-3">
          <div className="space-y-1">
            <h3 className="inline-flex items-center gap-2 text-sm font-bold text-ink">
              <Sparkles className="h-4 w-4 text-accent" />
              <span>
                {locale === 'zh' ? '头像动态效果' : 'Profile Picture Animation'}
              </span>
            </h3>
            <p className="text-xs text-ink-secondary">
              {locale === 'zh'
                ? '选择个人头像框动效，顶部导航栏和个人中心将同步即时生效。'
                : 'Pick a subtle motion frame for your avatar in Settings and the top navbar.'}
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label={locale === 'zh' ? '头像动态效果' : 'Profile Picture Animation'}
            className="grid grid-cols-2 sm:grid-cols-3 gap-3"
          >
            {AVATAR_ANIMATION_OPTIONS.map((opt) => {
              const selected = avatarAnimation === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSelectAvatarAnimation(opt.id)}
                  className={`flex min-h-[112px] flex-col items-start justify-between gap-2.5 rounded-2xl border p-3.5 text-left transition-colors cursor-pointer min-w-0 ${
                    selected
                      ? 'border-accent bg-accent/8 ring-1 ring-accent/30'
                      : 'border-border bg-canvas hover:border-accent/45 hover:bg-subtle/40'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <AnimatedAvatar
                      name={displayName}
                      image={accountImage}
                      animation={opt.id}
                      size="sm"
                    />
                    {selected && (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white shrink-0">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 w-full space-y-0.5">
                    <p className="text-xs sm:text-sm font-bold text-ink truncate">
                      {opt.name[locale]}
                    </p>
                    <p className="text-[11px] text-ink-secondary leading-snug line-clamp-2">
                      {opt.description[locale]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="w-full rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="rounded-xl bg-spark/15 p-2.5 text-spark-ink shrink-0">
            <Award className="h-5 w-5" />
          </div>
          <div className="space-y-1 min-w-0">
            <h3 className="text-sm font-bold text-ink">
              {locale === 'zh'
                ? 'LiteLearn 结业认证证书'
                : 'LiteLearn Completion Certificate'}
            </h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              {capstoneDone
                ? locale === 'zh'
                  ? `已完成 6.3 毕业架构实战！${certificateCode ? `核验码：${certificateCode}` : ''}`
                  : `Unit 6.3 Capstone complete! ${certificateCode ? `Code: ${certificateCode}` : ''}`
                : locale === 'zh'
                ? '完成第 6 模块（6.3 全栈架构设计器）后自动解锁可分享认证证书。'
                : 'Complete Unit 6.3 (Capstone Architecture Composer) to unlock your verifiable certificate.'}
            </p>
          </div>
        </div>
        {capstoneDone ? (
          <Link
            href={
              certificateCode
                ? `/certificate?code=${encodeURIComponent(certificateCode)}`
                : '/certificate'
            }
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-accent-hover"
          >
            <span>{locale === 'zh' ? '查看我的证书 →' : 'View Certificate →'}</span>
          </Link>
        ) : (
          <Link
            href="/learn"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border bg-canvas px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle"
          >
            <span>{locale === 'zh' ? '前往学习路线' : 'Go to Learning Map'}</span>
          </Link>
        )}
      </section>
    </div>
  );
}