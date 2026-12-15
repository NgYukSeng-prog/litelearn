'use client';

import React from 'react';
import Link from 'next/link';
import { Award, Check } from 'lucide-react';
import type { Locale } from '@/curriculum/types';

interface ProfileTabProps {
  locale: Locale;
  displayName: string;
  setDisplayName: (next: string) => void;
  providerLabel: string;
  accountEmail: string;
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
  providerLabel,
  accountEmail,
  isSignedIn,
  isStaticPreview,
  savingName,
  nameFeedback,
  onSaveName,
  capstoneDone,
  certificateCode,
}: ProfileTabProps) {
  const initials = (displayName || 'L')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center gap-4 border-b border-border/70 pb-5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-lg font-extrabold text-accent">
          {initials || 'LL'}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-ink truncate">{displayName}</h2>
            <span className="rounded-full border border-border bg-subtle px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
              {providerLabel}
            </span>
          </div>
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
            className="min-h-[44px] w-full max-w-md rounded-xl border border-border bg-canvas px-3.5 py-2 text-[16px] text-ink focus:border-accent focus:outline-none disabled:opacity-65"
          />
          {!isSignedIn && (
            <p className="text-xs text-ink-secondary">
              {locale === 'zh'
                ? '登录后可将昵称、证书署名和学习进度跨设备同步至 NeonDB。'
                : 'Sign in free to sync your display name, certificate name, and progress across devices.'}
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

      <div className="rounded-2xl border border-border bg-canvas p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-spark/15 p-2.5 text-spark-ink shrink-0">
            <Award className="h-5 w-5" />
          </div>
          <div className="space-y-1">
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
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle"
          >
            <span>{locale === 'zh' ? '前往学习路线' : 'Go to Learning Map'}</span>
          </Link>
        )}
      </div>
    </section>
  );
}