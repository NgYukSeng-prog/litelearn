'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download, LogOut, RotateCcw, ShieldAlert, Trash2 } from 'lucide-react';
import type { Locale } from '@/curriculum/types';

interface AccountDataTabProps {
  locale: Locale;
  isSignedIn: boolean;
  completedCount: number;
  totalXp: number;
  completionPct: number;
  onExportJson: () => void;
  onResetLocal: () => void;
  onLogout: () => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  deleteConfirmText: string;
  setDeleteConfirmText: (next: string) => void;
  deletingAccount: boolean;
  deleteError: string;
  localResetDone: boolean;
}

export function AccountDataTab({
  locale,
  isSignedIn,
  completedCount,
  totalXp,
  completionPct,
  onExportJson,
  onResetLocal,
  onLogout,
  onDeleteAccount,
  deleteConfirmText,
  setDeleteConfirmText,
  deletingAccount,
  deleteError,
  localResetDone,
}: AccountDataTabProps) {
  const [confirmLocalReset, setConfirmLocalReset] = useState(false);

  return (
    <div className="w-full space-y-6">
      <section className="w-full rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h2 className="text-base font-bold text-ink">
            {locale === 'zh' ? '导出学习进度 (JSON)' : 'Export Learning Progress (JSON)'}
          </h2>
          <p className="text-xs sm:text-sm text-ink-secondary">
            {locale === 'zh'
              ? `当前已完成 ${completedCount} / 18 单元 · 共 ${totalXp} XP (${completionPct}%)。`
              : `${completedCount} / 18 units complete · ${totalXp} XP earned (${completionPct}%).`}
          </p>
        </div>
        <button
          type="button"
          onClick={onExportJson}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-subtle px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle/80 cursor-pointer"
        >
          <Download className="h-4 w-4 text-accent" />
          <span>{locale === 'zh' ? '下载 JSON' : 'Download JSON'}</span>
        </button>
      </section>

      <section className="w-full rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="text-base font-bold text-ink">
              {locale === 'zh' ? '清除浏览器本地进度' : 'Reset Local Browser Progress'}
            </h3>
            <p className="text-xs sm:text-sm text-ink-secondary">
              {locale === 'zh'
                ? '清空当前设备保存的访客闯关记录与本地证书缓存。'
                : 'Clears guest mission progress and local certificate cache in this browser.'}
            </p>
          </div>
          {!confirmLocalReset ? (
            <button
              type="button"
              onClick={() => setConfirmLocalReset(true)}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-subtle px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle/80 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{locale === 'zh' ? '重置本地记录' : 'Reset Local Progress'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onResetLocal();
                  setConfirmLocalReset(false);
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                {locale === 'zh' ? '确认清空' : 'Confirm Reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmLocalReset(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-ink cursor-pointer"
              >
                {locale === 'zh' ? '取消' : 'Cancel'}
              </button>
            </div>
          )}
        </div>
        {localResetDone && (
          <p className="text-xs font-medium text-success-ink">
            {locale === 'zh' ? '本地学习进度已重置。' : 'Local browser progress cleared.'}
          </p>
        )}
      </section>

      <section className="w-full rounded-2xl border border-danger/35 bg-danger/5 p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-danger">
          <ShieldAlert className="h-5 w-5" />
          <h3 className="text-base font-bold">
            {locale === 'zh' ? '登录会话与永久注销' : 'Session & Account Deletion'}
          </h3>
        </div>

        {isSignedIn ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => void onLogout()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-subtle cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>{locale === 'zh' ? '退出当前登录' : 'Sign Out'}</span>
            </button>

            <div className="border-t border-danger/20 pt-4 space-y-3">
              <p className="text-xs sm:text-sm text-ink-secondary">
                {locale === 'zh'
                  ? '永久删除账号会清除 NeonDB 中的个人资料、学习进度、AI 导师配额和证书记录且不可恢复。请输入 DELETE 确认：'
                  : 'Permanently deleting your account removes your profile, NeonDB progress, tutor history, and certificates. Type DELETE to confirm:'}
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 sm:max-w-md">
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="DELETE"
                  aria-label="Type DELETE to confirm account deletion"
                  className="min-h-[44px] flex-1 rounded-xl border border-danger/40 bg-surface px-3.5 py-2 font-mono text-[16px] text-ink focus:border-danger focus:outline-none"
                />
                <button
                  type="button"
                  disabled={deleteConfirmText.trim() !== 'DELETE' || deletingAccount}
                  onClick={() => void onDeleteAccount()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white disabled:opacity-45 cursor-pointer disabled:cursor-default"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>
                    {deletingAccount
                      ? locale === 'zh'
                        ? '删除中…'
                        : 'Deleting…'
                      : locale === 'zh'
                      ? '永久注销账号'
                      : 'Delete Account'}
                  </span>
                </button>
              </div>
              {deleteError && <p className="text-xs text-danger">{deleteError}</p>}
            </div>
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-ink-secondary">
            {locale === 'zh'
              ? '你当前处于访客模式，服务端暂无你的个人数据库记录。随时可查看隐私说明页了解数据处理方式。'
              : 'You are in Guest Mode with no server account record stored. View our Privacy Policy for full data handling details.'}{' '}
            <Link href="/privacy" className="font-semibold text-accent underline">
              {locale === 'zh' ? '查看隐私政策' : 'Privacy Policy'}
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}