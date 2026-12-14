'use client';

import React, { useEffect, useState } from 'react';
import { CreditCard, Database, ShieldAlert, ShieldCheck, Wrench } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

export function PriceTamperSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [clientPrice, setClientPrice] = useState('99');
  const [serverCheck, setServerCheck] = useState(false);
  const [result, setResult] = useState<{
    status: string;
    tone: 'danger' | 'emerald' | 'amber';
    detail: string;
  } | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setClientPrice('99');
    setServerCheck(false);
    setResult(null);
  }, [resetSignal]);

  useEffect(() => {
    if (serverCheck) {
      onMissionComplete('m2-2-enable');
    }
    onStateSummaryChange(
      `Unit 2.2: clientPrice=$${clientPrice}, serverDbPrice=$99, serverValidation=${serverCheck}`
    );
  }, [clientPrice, serverCheck, onMissionComplete, onStateSummaryChange]);

  const handlePay = () => {
    const numeric = Number(clientPrice);
    if (Number.isNaN(numeric) || numeric < 0) {
      setResult({
        status: '400 Invalid Number',
        tone: 'danger',
        detail:
          locale === 'zh'
            ? '请输入有效数字金额（例如把 99 改成 1）。'
            : 'Enter a valid numeric amount (for example, change 99 to 1).',
      });
      return;
    }

    if (serverCheck) {
      if (numeric !== 99) {
        setResult({
          status: '400 Price Tampering Rejected',
          tone: 'emerald',
          detail:
            locale === 'zh'
              ? `拦截成功！前端传来的 $${numeric} 与数据库原价 $99 不符，订单已拒绝。`
              : `Blocked! Client sent $${numeric}, which disagrees with the $99 DB price. Transaction rejected.`,
        });
        onMissionComplete('m2-2-reject');
        onLogChange?.({
          status: '400 Rejected',
          tone: 'emerald',
          message: {
            en: 'Server DB Price Lookup caught the $1 tampering attempt and returned 400.',
            zh: '服务端查库核价成功抓出 $1 篡改请求，并返回 400 拦截提示。',
          },
        });
      } else {
        setResult({
          status: '200 OK · Charged $99',
          tone: 'emerald',
          detail:
            locale === 'zh'
              ? '前端金额与数据库原价 $99 一致，安全完成扣款。'
              : 'Client amount matched the trusted $99 DB price. Payment processed safely.',
        });
        onLogChange?.({
          status: '200 OK',
          tone: 'emerald',
          message: {
            en: 'Legitimate $99 payment verified against database price.',
            zh: '合法 $99 订单已通过数据库核价放行。',
          },
        });
      }
      return;
    }

    if (numeric < 99) {
      setResult({
        status: `VULNERABLE · Charged $${numeric}!`,
        tone: 'danger',
        detail:
          locale === 'zh'
            ? `糟糕！后端直接轻信了前端发来的 $${numeric}，买家只花 $${numeric} 就买走了 $99 课程！`
            : `Exploit succeeded! The server blindly trusted clientPrice=$${numeric} and sold a $99 course for $${numeric}!`,
      });
      onMissionComplete('m2-2-hack');
      onLogChange?.({
        status: `BREACH ($${numeric})`,
        tone: 'danger',
        message: {
          en: `Server blindly trusted clientPrice=$${numeric}. Proceed to Step 2 to fix it!`,
          zh: `服务器轻信了前端传来的 $${numeric}！点击下一步去后端开启防线。`,
        },
      });
    } else {
      setResult({
        status: '200 OK · Charged $99 (Unprotected)',
        tone: 'amber',
        detail:
          locale === 'zh'
            ? '虽然这次付了 $99，但后端其实完全没查库。试着把价格改成 1！'
            : 'Charged $99—but only because you didn’t tamper with DevTools yet. Try changing 99 to 1!',
      });
    }
  };

  return (
    <div className="space-y-4">
      <div
        className={`grid grid-cols-1 ${
          stage >= 1 ? 'sm:grid-cols-2' : ''
        } gap-3.5 rounded-2xl bg-subtle/55 p-4`}
      >
        <div className="rounded-xl border border-border/80 bg-surface p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-ink">
            <Wrench className="h-4 w-4 text-spark-ink shrink-0" />
            <span>{locale === 'zh' ? '浏览器 DevTools (可篡改)' : 'Browser DevTools (Editable)'}</span>
          </div>
          <SpotlightTarget
            active={activeMissionId === 'm2-2-hack'}
            locale={locale}
            badge={{ en: 'Set to 1 & Pay', zh: '改成 1 并支付' }}
            className="space-y-1.5"
          >
            <label htmlFor="devtools-price" className="block text-xs text-ink-secondary">
              {locale === 'zh' ? '前端发送的 price (USD):' : 'clientPrice payload (USD):'}
            </label>
            <input
              id="devtools-price"
              type="number"
              value={clientPrice}
              onChange={(e) => setClientPrice(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-border/80 bg-canvas px-3 py-2 font-mono font-bold text-ink focus:border-accent focus:outline-none"
            />
          </SpotlightTarget>
          <SpotlightTarget active={activeMissionId === 'm2-2-reject'} locale={locale}>
            <button
              type="button"
              onClick={handlePay}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
            >
              <CreditCard className="h-4 w-4" />
              <span>{locale === 'zh' ? '立即支付' : 'Pay Now'}</span>
            </button>
          </SpotlightTarget>
        </div>

        {stage >= 1 && (
          <div className="rounded-xl border border-border/80 bg-surface p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-ink">
              <Database className="h-4 w-4 text-accent shrink-0" />
              <span>{locale === 'zh' ? '后端服务器 & 数据库' : 'Backend Server & DB'}</span>
            </div>
            <div className="rounded-lg border border-border/70 bg-canvas p-2.5 text-xs font-mono">
              <p className="text-ink-secondary">DB.products[&quot;lifetime&quot;]</p>
              <p className="font-bold text-success-ink mt-0.5">truePrice = $99.00</p>
            </div>
            <SpotlightTarget active={activeMissionId === 'm2-2-enable'} locale={locale}>
              <label className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-border/80 bg-canvas px-3 py-2 text-xs font-semibold text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={serverCheck}
                  onChange={(e) => setServerCheck(e.target.checked)}
                  className="h-4 w-4 accent-success cursor-pointer"
                />
                <span>
                  {locale === 'zh'
                    ? '开启服务端数据库价格核验'
                    : 'Enable Server-Side DB Price Lookup'}
                </span>
              </label>
            </SpotlightTarget>
          </div>
        )}
      </div>

      {result && (
        <div
          className={`rounded-2xl border p-4 space-y-1 ${
            result.tone === 'danger'
              ? 'border-danger/40 bg-danger/10'
              : result.tone === 'emerald'
              ? 'border-success/40 bg-success/10'
              : 'border-spark/40 bg-spark/10'
          }`}
        >
          <p
            className={`text-xs font-mono font-bold flex items-center gap-1.5 ${
              result.tone === 'danger'
                ? 'text-danger-ink'
                : result.tone === 'emerald'
                ? 'text-success-ink'
                : 'text-spark-ink'
            }`}
          >
            {result.tone === 'danger' ? (
              <ShieldAlert className="h-4 w-4" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            {result.status}
          </p>
          <p className="text-xs sm:text-sm text-ink">{result.detail}</p>
        </div>
      )}
    </div>
  );
}