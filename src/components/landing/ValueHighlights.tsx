'use client';

import React from 'react';
import { Bot, CheckCircle2, Sliders, Terminal } from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';

export function ValueHighlights() {
  const { locale, t } = useLocale();
  const [first, second] = UI_COPY.highlights.items;

  return (
    <section className="py-14 sm:py-16 lg:py-20 border-b border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] space-y-12 lg:space-y-16">
        <div className="max-w-xl">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-accent">
            {t(UI_COPY.highlights.eyebrow)}
          </p>
        </div>

        {/* Highlight 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-spark/15 px-3 py-1 text-xs font-semibold text-spark-ink">
              <Sliders className="h-3.5 w-3.5" />
              {t(first.badge)}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              {t(first.title)}
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              {t(first.body)}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {first.chips.map((chip, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-subtle px-3 py-1.5 text-xs font-medium text-ink"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-success-ink shrink-0" />
                  {t(chip)}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <div className="rounded-2xl border border-border bg-canvas p-4 sm:p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-ink-secondary border-b border-border pb-2.5">
                <span className="inline-flex items-center gap-1.5">
                  <Terminal className="h-3.5 w-3.5 text-accent shrink-0" />
                  POST /api/checkout
                </span>
                <span className="rounded bg-danger/15 px-2 py-0.5 font-semibold text-danger-ink">
                  400 Price Tampering
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-border bg-surface p-3 min-w-0">
                  <p className="font-mono text-[11px] text-ink-secondary">
                    {locale === 'zh' ? '浏览器端提交' : 'Browser Payload'}
                  </p>
                  <p className="mt-1 font-mono font-bold text-danger-ink">
                    price: $1.00
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3 min-w-0">
                  <p className="font-mono text-[11px] text-ink-secondary">
                    {locale === 'zh' ? '数据库真实价格' : 'Server DB Price'}
                  </p>
                  <p className="mt-1 font-mono font-bold text-success-ink">
                    price: $49.00
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-xs text-ink flex items-start sm:items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success-ink shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  {locale === 'zh'
                    ? '任务 2 已自动通过：服务器拒绝了前端篡改金额 (+10 XP)'
                    : 'Mission 2 Auto-Checked: Server rejected tampered total (+10 XP)'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Highlight 2 (Alternating) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1 min-w-0">
            <div className="rounded-2xl border border-border bg-canvas p-4 sm:p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-border pb-2.5">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <Bot className="h-4 w-4 text-accent shrink-0" />
                  {locale === 'zh' ? 'LiteLearn AI 导师' : 'LiteLearn AI Tutor'}
                </span>
                <span className="font-mono text-[11px] rounded-full bg-accent/10 px-2.5 py-0.5 text-accent font-semibold">
                  {locale === 'zh' ? '已读取沙盒状态' : 'Sandbox Context Active'}
                </span>
              </div>
              <div className="rounded-lg bg-subtle px-3 py-2 font-mono text-[11px] text-ink-secondary break-words">
                {locale === 'zh'
                  ? '上下文：Unit 1.2 · Temperature = 1.4 · JSON 语法解析失败'
                  : 'Context: Unit 1.2 · Temperature = 1.4 · JSON parse error'}
              </div>
              <div className="rounded-xl border border-border bg-surface p-3.5 text-xs sm:text-sm text-ink leading-relaxed">
                {locale === 'zh'
                  ? '你把 Temperature 调到了 1.4，模型会更偏爱低概率的“创意词”，从而把严谨的引号或逗号写乱。试着降到 0.2 再运行一次！'
                  : 'You raised Temperature to 1.4, so the model picks low-probability tokens—breaking strict JSON quotes. Try lowering it to 0.2 and re-running!'}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 space-y-4 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
              <Bot className="h-3.5 w-3.5" />
              {t(second.badge)}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              {t(second.title)}
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
              {t(second.body)}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {second.chips.map((chip, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-subtle px-3 py-1.5 text-xs font-medium text-ink"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-success-ink shrink-0" />
                  {t(chip)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}