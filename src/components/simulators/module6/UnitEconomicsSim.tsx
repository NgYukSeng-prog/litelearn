'use client';

import React, { useEffect, useState } from 'react';
import { Calculator, ShieldCheck, TrendingDown, TrendingUp } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

export function UnitEconomicsSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [dailyCapOn, setDailyCapOn] = useState(false);
  const [outputCapOn, setOutputCapOn] = useState(false);
  const [forecast, setForecast] = useState<{
    monthlyApiCost: number;
    marginPct: number;
  } | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setDailyCapOn(false);
    setOutputCapOn(false);
    setForecast(null);
  }, [resetSignal]);

  useEffect(() => {
    if (dailyCapOn && outputCapOn) {
      onMissionComplete('m6-2-cap');
    }
    onStateSummaryChange(
      `Unit 6.2: dailyCap=${dailyCapOn}, outputCap=${outputCapOn}, margin=${forecast?.marginPct ?? 'none'}%`
    );
  }, [dailyCapOn, outputCapOn, forecast?.marginPct, onMissionComplete, onStateSummaryChange]);

  const runForecast = () => {
    const rev = 12;
    const effectiveRequestsPerDay = dailyCapOn ? 100 : 300;
    const costPerReq = outputCapOn ? 0.0008 : 0.0033;
    const monthlyApiCost = Number((effectiveRequestsPerDay * 30 * costPerReq).toFixed(2));
    const marginPct = Math.round(((rev - monthlyApiCost) / rev) * 100);

    setForecast({ monthlyApiCost, marginPct });

    if (!dailyCapOn && !outputCapOn) {
      onMissionComplete('m6-2-bleed');
      onLogChange?.({
        status: `${marginPct}% Margin (LOSS)`,
        tone: 'danger',
        message: {
          en: `Uncapped heavy user cost $${monthlyApiCost}/mo on a $12/mo plan—losing money!`,
          zh: `无上限重度用户每月烧掉 $${monthlyApiCost}，远超 $12 月费直接亏损！`,
        },
      });
      return;
    }

    if (dailyCapOn && outputCapOn && marginPct >= 70) {
      onMissionComplete('m6-2-margin');
      onLogChange?.({
        status: `${marginPct}% Margin (Safe)`,
        tone: 'emerald',
        message: {
          en: `Protected! Daily Quota + 350-token cap locked worst-case cost to $${monthlyApiCost}/mo (${marginPct}% margin).`,
          zh: `双重保护生效！极限月成本锁死在 $${monthlyApiCost}，毛利率稳居 ${marginPct}%！`,
        },
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        <div className="rounded-xl border border-border/80 bg-surface p-3 text-xs font-mono text-ink">
          {locale === 'zh'
            ? '场景：Pro 会员 $12/月 · 重度用户压力测试（最高 300 次/天）'
            : 'Scenario: $12/mo Pro Plan · Heavy User Stress Test (up to 300 req/day)'}
        </div>

        {stage >= 1 && (
          <SpotlightTarget
            active={activeMissionId === 'm6-2-cap'}
            locale={locale}
            className="rounded-xl border border-border/80 bg-surface p-3 space-y-1.5"
          >
            <label className="flex min-h-[40px] items-center gap-2.5 text-xs sm:text-sm font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={dailyCapOn}
                onChange={(e) => setDailyCapOn(e.target.checked)}
                className="h-4 w-4 accent-success cursor-pointer"
              />
              <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
              <span>
                {locale === 'zh'
                  ? '开启原子级每日配额 (100 次/天)'
                  : 'Atomic Daily Quota Cap (100/day)'}
              </span>
            </label>
            <label className="flex min-h-[40px] items-center gap-2.5 text-xs sm:text-sm font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={outputCapOn}
                onChange={(e) => setOutputCapOn(e.target.checked)}
                className="h-4 w-4 accent-success cursor-pointer"
              />
              <ShieldCheck className="h-4 w-4 text-success-ink shrink-0" />
              <span>maxOutputTokens = 350</span>
            </label>
          </SpotlightTarget>
        )}

        <SpotlightTarget
          active={activeMissionId === 'm6-2-bleed' || activeMissionId === 'm6-2-margin'}
          locale={locale}
        >
          <button
            type="button"
            onClick={runForecast}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <Calculator className="h-4 w-4" />
            <span>{locale === 'zh' ? '运行测算' : 'Run Forecast'}</span>
          </button>
        </SpotlightTarget>
      </div>

      {forecast && (
        <div
          className={`rounded-2xl border p-4 grid grid-cols-2 gap-3 ${
            forecast.marginPct >= 70
              ? 'border-success/40 bg-success/10'
              : 'border-danger/40 bg-danger/10'
          }`}
        >
          <div className="rounded-xl border border-border/70 bg-surface p-3">
            <p className="text-[11px] font-mono text-ink-secondary">
              {locale === 'zh' ? '单人月度 AI 成本' : 'Monthly AI Cost'}
            </p>
            <p className="mt-1 text-xl font-extrabold font-mono text-ink">
              ${forecast.monthlyApiCost.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-border/70 bg-surface p-3">
            <p className="text-[11px] font-mono text-ink-secondary flex items-center gap-1">
              {forecast.marginPct >= 70 ? (
                <TrendingUp className="h-3.5 w-3.5 text-success-ink" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 text-danger-ink" />
              )}
              <span>{locale === 'zh' ? '毛利率' : 'Gross Margin'}</span>
            </p>
            <p
              className={`mt-1 text-xl font-extrabold font-mono ${
                forecast.marginPct >= 70 ? 'text-success-ink' : 'text-danger-ink'
              }`}
            >
              {forecast.marginPct}%
            </p>
          </div>
        </div>
      )}
    </div>
  );
}