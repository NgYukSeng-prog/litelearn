'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Mail,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';
import { useAuthState } from '@/components/providers/AuthStateContext';
import { resolveCouponDiscount } from '@/lib/billing/coupons';

function formatUsd(cents: number): string {
  const dollars = cents / 100;
  return Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}

export function PricingSection({ id = 'pricing' }: { id?: string }) {
  const { locale, t } = useLocale();
  const { isStaticPreview } = useAuthState();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponError, setCouponError] = useState('');
  const [loadingTier, setLoadingTier] = useState<'lifetime' | 'pro' | null>(null);
  const [noticeModal, setNoticeModal] = useState<{
    mode: 'prebilling' | 'signin';
    tier: 'lifetime' | 'pro';
  } | null>(null);

  const lifetimeCoupon = resolveCouponDiscount(appliedCoupon, 4900);
  const proCoupon = resolveCouponDiscount(appliedCoupon, 1200);
  const hasDiscount = lifetimeCoupon.valid;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = couponInput.trim().toUpperCase();
    if (!trimmed) {
      setAppliedCoupon('');
      setCouponError('');
      return;
    }
    const check = resolveCouponDiscount(trimmed, 4900);
    if (!check.valid) {
      setAppliedCoupon('');
      setCouponError(
        locale === 'zh'
          ? '优惠码无效，可尝试 LAUNCH20'
          : 'Promo code not recognized — try LAUNCH20'
      );
      return;
    }
    setCouponError('');
    setAppliedCoupon(check.normalizedCode);
  };

  const handlePaidCheckout = async (tier: 'lifetime' | 'pro') => {
    if (isStaticPreview) {
      setNoticeModal({ mode: 'prebilling', tier });
      return;
    }

    setLoadingTier(tier);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'stripe',
          planTier: tier,
          couponCode: appliedCoupon || undefined,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        code?: string;
        error?: string;
      };

      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }

      if (res.status === 401) {
        setNoticeModal({ mode: 'signin', tier });
        return;
      }

      if (res.status === 400 && data.code === 'INVALID_COUPON') {
        setCouponError(
          data.error ||
            (locale === 'zh' ? '优惠码无效' : 'Invalid promo code.')
        );
        return;
      }

      setNoticeModal({ mode: 'prebilling', tier });
    } catch {
      setNoticeModal({ mode: 'prebilling', tier });
    } finally {
      setLoadingTier(null);
    }
  };

  return (
    <section
      id={id}
      className="py-14 sm:py-16 lg:py-20 border-b border-border bg-surface"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
              {t(UI_COPY.pricing.eyebrow)}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              {t(UI_COPY.pricing.title)}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-secondary leading-relaxed">
              {t(UI_COPY.pricing.subtitle)}
            </p>
          </div>

          {/* Optional Promo / Coupon Bar */}
          <form
            onSubmit={handleApplyCoupon}
            className="flex flex-col gap-1.5 w-full lg:w-auto lg:min-w-[330px]"
          >
            <label
              htmlFor={`coupon-input-${id}`}
              className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary"
            >
              <Tag className="h-3.5 w-3.5 text-accent" />
              <span>
                {locale === 'zh'
                  ? '优惠码（可选，输入 LAUNCH20 享 8 折）'
                  : 'Promo Code (optional — try LAUNCH20 for 20% off)'}
              </span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id={`coupon-input-${id}`}
                type="text"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value);
                  if (!e.target.value.trim()) {
                    setAppliedCoupon('');
                    setCouponError('');
                  }
                }}
                placeholder="LAUNCH20"
                className="min-h-[44px] flex-1 rounded-xl border border-border bg-canvas px-3.5 py-2 font-mono text-[16px] uppercase text-ink placeholder:text-ink-secondary/60 focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] shrink-0 rounded-xl border border-border bg-canvas px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-subtle cursor-pointer"
              >
                {locale === 'zh' ? '应用' : 'Apply'}
              </button>
            </div>
            {couponError && (
              <p className="text-xs text-danger">{couponError}</p>
            )}
            {hasDiscount && (
              <p className="text-xs font-medium text-success-ink">
                {locale === 'zh'
                  ? `已应用 ${lifetimeCoupon.normalizedCode}（立减 ${lifetimeCoupon.discountPct}%）`
                  : `${lifetimeCoupon.normalizedCode} applied (${lifetimeCoupon.discountPct}% off)`}
              </p>
            )}
          </form>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {UI_COPY.pricing.tiers.map((tier, idx) => {
            const highlighted = 'highlighted' in tier && tier.highlighted;
            const spanThirdOnTablet =
              idx === 2 ? 'md:col-span-2 lg:col-span-1' : '';
            const discountedPrice =
              hasDiscount && tier.id === 'lifetime'
                ? formatUsd(lifetimeCoupon.finalCents)
                : hasDiscount && tier.id === 'pro'
                ? formatUsd(proCoupon.finalCents)
                : null;

            return (
              <div
                key={tier.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-6 sm:p-7 min-w-0 ${spanThirdOnTablet} ${
                  highlighted
                    ? 'border-accent bg-canvas shadow-lg shadow-accent/10 ring-1 ring-accent/30'
                    : 'border-border bg-canvas'
                }`}
              >
                {highlighted && (
                  <span className="absolute -top-3 right-6 inline-flex items-center gap-1 rounded-full bg-spark px-3 py-0.5 text-xs font-bold text-slate-950 shadow-xs">
                    <Sparkles className="h-3 w-3" />
                    {t(UI_COPY.pricing.popularBadge)}
                  </span>
                )}

                <div>
                  <h3 className="text-lg font-bold text-ink">{t(tier.name)}</h3>
                  <div className="mt-3 flex items-baseline gap-2 flex-wrap">
                    {discountedPrice ? (
                      <>
                        <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-accent">
                          {discountedPrice}
                        </span>
                        <span className="text-lg font-bold line-through text-ink-secondary/70">
                          {t(tier.price)}
                        </span>
                      </>
                    ) : (
                      <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
                        {t(tier.price)}
                      </span>
                    )}
                    <span className="text-sm font-medium text-ink-secondary">
                      {t(tier.cadence)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
                    {t(tier.description)}
                  </p>

                  <ul className="mt-6 space-y-3 text-sm text-ink">
                    {tier.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5 min-w-0">
                        <Check className="h-4 w-4 text-success-ink shrink-0 mt-0.5" />
                        <span className="leading-snug">{t(feat)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  {tier.id === 'free' ? (
                    <Link
                      href="/learn"
                      className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-subtle transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {t(tier.cta)}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={loadingTier === tier.id}
                      onClick={() =>
                        void handlePaidCheckout(
                          tier.id === 'pro' ? 'pro' : 'lifetime'
                        )
                      }
                      className={`flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        highlighted
                          ? 'bg-accent text-white hover:bg-accent-hover'
                          : 'border border-border bg-surface text-ink hover:bg-subtle'
                      }`}
                    >
                      {loadingTier === tier.id
                        ? locale === 'zh'
                          ? '正在准备结账…'
                          : 'Preparing checkout…'
                        : t(tier.cta)}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-xs text-ink-secondary">
          {t(UI_COPY.pricing.billingNote)}
        </p>
      </div>

      {/* Graceful Pre-Billing / Sign-In Modal */}
      {noticeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            noticeModal.mode === 'signin'
              ? locale === 'zh'
                ? '请先登录账号'
                : 'Sign In to Upgrade'
              : locale === 'zh'
              ? '支付即将开放'
              : 'Payments Opening Soon'
          }
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-ink/45"
            onClick={() => setNoticeModal(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-spark/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-spark-ink">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {noticeModal.tier === 'lifetime'
                      ? locale === 'zh'
                        ? '终身建造者通行证'
                        : 'Lifetime Pass'
                      : locale === 'zh'
                      ? 'Pro 月度专业版'
                      : 'Pro Monthly'}
                  </span>
                </span>
                <h3 className="text-lg font-extrabold text-ink">
                  {noticeModal.mode === 'signin'
                    ? locale === 'zh'
                      ? '请先免费登录再完成升级'
                      : 'Sign in free before upgrading'
                    : locale === 'zh'
                    ? '支付通道即将开放'
                    : 'Payments opening soon'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setNoticeModal(null)}
                aria-label={locale === 'zh' ? '关闭弹窗' : 'Close dialog'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink-secondary hover:bg-subtle cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm text-ink-secondary leading-relaxed">
              {noticeModal.mode === 'signin'
                ? locale === 'zh'
                  ? '为了把你的解锁权限与证书安全绑定到个人账户，请先免费登录（支持 Google 或邮箱），再前往结账。'
                  : 'Sign in with a free account first so your plan unlock and certificate are securely linked to your profile.'
                : locale === 'zh'
                ? '支付功能即将上线 — 现在就可以免费畅玩第 1.1 单元免费互动实验（登录后畅玩 7 个入门实验），或联系 group.litework@gmail.com 申请抢先体验。'
                : 'Payments opening soon — try Unit 1.1 Free Trial now (or sign in free for 7 starter labs) or contact group.litework@gmail.com for early access.'}
            </p>

            <div className="flex flex-col gap-2.5 pt-1">
              {noticeModal.mode === 'signin' ? (
                <Link
                  href="/login"
                  onClick={() => setNoticeModal(null)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
                >
                  <span>{locale === 'zh' ? '前往登录 →' : 'Sign In Free →'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/learn"
                  onClick={() => setNoticeModal(null)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
                >
                  <span>
                    {locale === 'zh'
                      ? '立即体验免费实验 →'
                      : 'Try Unit 1.1 Free Trial →'}
                  </span>
                </Link>
              )}

              <a
                href="mailto:group.litework@gmail.com?subject=LiteLearn%20Early%20Access"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-subtle px-4 py-2.5 text-sm font-semibold text-ink hover:bg-subtle/80"
              >
                <Mail className="h-4 w-4 text-accent" />
                <span>group.litework@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}