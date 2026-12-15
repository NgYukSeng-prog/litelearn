'use client';

import React, { useEffect, useState } from 'react';
import { CreditCard, Database, Sliders, User } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useMotionPreference } from '@/components/providers/MotionPrefProvider';
import { useAvatarAnimation } from '@/components/providers/AvatarPrefProvider';
import { useAuthState } from '@/components/providers/AuthStateContext';
import { useProgress } from '@/lib/progress/useProgress';
import { clearGuestProgress } from '@/lib/progress/guestStore';
import { getDailyTutorLimit } from '@/lib/entitlements';
import { normalizeAvatarAnimation, type AvatarAnimationStyle } from '@/lib/avatar/animations';
import { CERTIFICATE_STORAGE_KEY } from '@/components/simulators/module6/CapstoneComposerSim';
import { ProfileTab } from '@/components/settings/ProfileTab';
import { PlanUsageTab } from '@/components/settings/PlanUsageTab';
import { PreferencesTab } from '@/components/settings/PreferencesTab';
import { AccountDataTab } from '@/components/settings/AccountDataTab';

type SettingsTab = 'profile' | 'plan' | 'preferences' | 'account';

interface AccountApiPayload {
  profile?: {
    id: string;
    email: string;
    name: string;
    image: string | null;
    preferredLocale: string;
    avatarAnimation?: string;
  };
  usage?: { used: number; limit: number; remaining: number };
  certificate?: { certificateCode: string } | null;
}

export default function SettingsPage() {
  const { locale, setLocale } = useLocale();
  const { theme, setTheme } = useTheme();
  const { reducedMotion, setReducedMotion } = useMotionPreference();
  const { avatarAnimation, setAvatarAnimation } = useAvatarAnimation();
  const { status, user, isStaticPreview, logout } = useAuthState();
  const {
    snapshot,
    effectiveTier,
    planLabel,
    completedUnitCodes,
    totalXp,
    completionPct,
    setDevPlanTier,
    devSwitcherVisible,
  } = useProgress();

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [displayName, setDisplayName] = useState('LiteLearn Builder');
  const [accountEmail, setAccountEmail] = useState('');
  const [accountImage, setAccountImage] = useState<string | null>(null);
  const [usage, setUsage] = useState({
    used: 0,
    limit: getDailyTutorLimit(effectiveTier),
    remaining: getDailyTutorLimit(effectiveTier),
  });
  const [certificateCode, setCertificateCode] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [nameFeedback, setNameFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [localResetDone, setLocalResetDone] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const isSignedIn = !isStaticPreview && status === 'authenticated' && Boolean(user);

  useEffect(() => {
    if (user) {
      setDisplayName(user.name || 'LiteLearn Builder');
      setAccountEmail(user.email || '');
      setAccountImage(user.image ?? null);
    } else {
      setDisplayName(locale === 'zh' ? '访客学习者' : 'Guest Explorer');
      setAccountEmail('');
      setAccountImage(null);
    }
  }, [user, locale]);

  useEffect(() => {
    try {
      const localCert = window.localStorage.getItem(CERTIFICATE_STORAGE_KEY) || '';
      if (localCert) setCertificateCode(localCert);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const tierLimit = getDailyTutorLimit(effectiveTier);
    setUsage((prev) => ({
      used: Math.min(prev.used, tierLimit),
      limit: tierLimit,
      remaining: Math.max(0, tierLimit - Math.min(prev.used, tierLimit)),
    }));
  }, [effectiveTier]);

  useEffect(() => {
    if (!isSignedIn) return;
    let cancelled = false;
    fetch('/api/account', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<AccountApiPayload>) : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (data.profile) {
          setDisplayName(data.profile.name || 'LiteLearn Builder');
          setAccountEmail(data.profile.email || '');
          setAccountImage(data.profile.image ?? null);
          if (data.profile.avatarAnimation) {
            setAvatarAnimation(normalizeAvatarAnimation(data.profile.avatarAnimation));
          }
        }
        if (data.usage) setUsage(data.usage);
        if (data.certificate?.certificateCode) {
          setCertificateCode(data.certificate.certificateCode);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isSignedIn, setAvatarAnimation]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn || !displayName.trim()) return;
    setSavingName(true);
    setNameFeedback(null);
    try {
      const res = await fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: displayName.trim() }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { message?: string };
        setNameFeedback({
          type: 'err',
          text: err.message || (locale === 'zh' ? '保存失败。' : 'Failed to update name.'),
        });
        return;
      }
      setNameFeedback({
        type: 'ok',
        text: locale === 'zh' ? '昵称已同步至云端。' : 'Display name saved.',
      });
    } catch {
      setNameFeedback({
        type: 'err',
        text: locale === 'zh' ? '网络异常。' : 'Network error.',
      });
    } finally {
      setSavingName(false);
    }
  };

  const handleSelectAvatarAnimation = (next: AvatarAnimationStyle) => {
    setAvatarAnimation(next);
    if (isSignedIn) {
      fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatarAnimation: next }),
      }).catch(() => {});
    }
  };

  const handleLocaleSwitch = (next: 'en' | 'zh') => {
    setLocale(next);
    if (isSignedIn) {
      fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferredLocale: next }),
      }).catch(() => {});
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      product: 'LiteLearn by LiteWork Group',
      locale,
      planTier: effectiveTier,
      totalXp,
      completionPct,
      completedUnitCodes,
      certificateCode: certificateCode || null,
      snapshot,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'litelearn-progress.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleResetLocal = () => {
    clearGuestProgress();
    try {
      window.localStorage.removeItem(CERTIFICATE_STORAGE_KEY);
    } catch {
      // ignore
    }
    setCertificateCode('');
    setLocalResetDone(true);
  };

  const handleDeleteAccount = async () => {
    if (!isSignedIn || deleteConfirmText.trim() !== 'DELETE') return;
    setDeletingAccount(true);
    setDeleteError('');
    try {
      const res = await fetch('/api/account', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: 'DELETE' }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { message?: string };
        setDeleteError(err.message || (locale === 'zh' ? '注销失败。' : 'Could not delete account.'));
        return;
      }
      clearGuestProgress();
      window.location.href = '/';
    } catch {
      setDeleteError(locale === 'zh' ? '网络异常。' : 'Network error.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const tabs: Array<{ id: SettingsTab; label: { en: string; zh: string }; icon: React.ReactNode }> = [
    { id: 'profile', label: { en: 'Profile', zh: '个人资料' }, icon: <User className="h-4 w-4 shrink-0" /> },
    { id: 'plan', label: { en: 'Plan & AI Tutor Usage', zh: '套餐与 AI 额度' }, icon: <CreditCard className="h-4 w-4 shrink-0" /> },
    { id: 'preferences', label: { en: 'Preferences', zh: '偏好设置' }, icon: <Sliders className="h-4 w-4 shrink-0" /> },
    { id: 'account', label: { en: 'Account & Data', zh: '账号与数据' }, icon: <Database className="h-4 w-4 shrink-0" /> },
  ];

  const capstoneDone = completedUnitCodes.includes('6.3') || Boolean(certificateCode);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          {locale === 'zh' ? '账户与偏好设置' : 'Settings & Account'}
        </h1>
        <p className="text-sm text-ink-secondary">
          {locale === 'zh'
            ? '管理你的资料、每日 Gemini AI 导师额度、语言偏好与学习数据导出。'
            : 'Manage your profile, daily AI Tutor quota, language preferences, and progress data.'}
        </p>
      </div>

      {/* Mobile Horizontal Pill Tabs (< md) */}
      <div
        role="tablist"
        aria-label={locale === 'zh' ? '设置分类' : 'Settings sections'}
        className="flex md:hidden gap-2 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-accent bg-accent text-white shadow-xs'
                : 'border-border bg-surface text-ink-secondary hover:text-ink'
            }`}
          >
            {tab.icon}
            <span>{tab.label[locale]}</span>
          </button>
        ))}
      </div>

      {/* Rigid Desktop Two-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] gap-6 items-start">
        <aside className="hidden md:flex flex-col gap-1.5 sticky top-24 rounded-2xl border border-border bg-surface p-2.5 shadow-xs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer text-left ${
                activeTab === tab.id
                  ? 'bg-accent/12 text-accent'
                  : 'text-ink-secondary hover:bg-subtle hover:text-ink'
              }`}
            >
              {tab.icon}
              <span>{tab.label[locale]}</span>
            </button>
          ))}
        </aside>

        <main className="w-full min-w-0">
          {activeTab === 'profile' && (
            <ProfileTab
              locale={locale}
              displayName={displayName}
              setDisplayName={setDisplayName}
              accountEmail={accountEmail}
              accountImage={accountImage}
              avatarAnimation={avatarAnimation}
              onSelectAvatarAnimation={handleSelectAvatarAnimation}
              isSignedIn={isSignedIn}
              isStaticPreview={isStaticPreview}
              savingName={savingName}
              nameFeedback={nameFeedback}
              onSaveName={handleSaveName}
              capstoneDone={capstoneDone}
              certificateCode={certificateCode}
            />
          )}

          {activeTab === 'plan' && (
            <PlanUsageTab
              locale={locale}
              effectiveTier={effectiveTier}
              planLabel={planLabel}
              usage={usage}
              devSwitcherVisible={devSwitcherVisible}
              onSetDevPlanTier={setDevPlanTier}
            />
          )}

          {activeTab === 'preferences' && (
            <PreferencesTab
              locale={locale}
              onSelectLocale={handleLocaleSwitch}
              theme={theme}
              onSelectTheme={setTheme}
              reducedMotion={reducedMotion}
              onToggleReducedMotion={setReducedMotion}
            />
          )}

          {activeTab === 'account' && (
            <AccountDataTab
              locale={locale}
              isSignedIn={isSignedIn}
              completedCount={completedUnitCodes.length}
              totalXp={totalXp}
              completionPct={completionPct}
              onExportJson={handleExportJson}
              onResetLocal={handleResetLocal}
              onLogout={logout}
              onDeleteAccount={handleDeleteAccount}
              deleteConfirmText={deleteConfirmText}
              setDeleteConfirmText={setDeleteConfirmText}
              deletingAccount={deletingAccount}
              deleteError={deleteError}
              localResetDone={localResetDone}
            />
          )}
        </main>
      </div>
    </div>
  );
}