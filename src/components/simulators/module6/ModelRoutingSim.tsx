'use client';

import React, { useEffect, useState } from 'react';
import { Gauge, GitBranch, Play } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

export function ModelRoutingSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [routerOn, setRouterOn] = useState(false);
  const [metrics, setMetrics] = useState<{
    cost: number;
    latencyMs: number;
    routed: boolean;
  } | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setRouterOn(false);
    setMetrics(null);
  }, [resetSignal]);

  useEffect(() => {
    if (routerOn) onMissionComplete('m6-1-router');
    onStateSummaryChange(
      `Unit 6.1: routerOn=${routerOn}, lastCost=${metrics?.cost ?? 'none'}`
    );
  }, [routerOn, metrics?.cost, onMissionComplete, onStateSummaryChange]);

  const simulate = () => {
    if (!routerOn) {
      setMetrics({ cost: 30.0, latencyMs: 2400, routed: false });
      onMissionComplete('m6-1-baseline');
      onLogChange?.({
        status: '$30.00 · 2,400ms',
        tone: 'amber',
        message: {
          en: 'All 1,000 requests hit the Frontier model ($30.00, 2,400ms avg latency).',
          zh: '1,000 次请求全走昂贵旗舰模型：成本 $30.00，平均延迟 2,400ms。',
        },
      });
      return;
    }

    setMetrics({ cost: 6.8, latencyMs: 620, routed: true });
    onMissionComplete('m6-1-optimize');
    onLogChange?.({
      status: '$6.80 · 620ms (-77%)',
      tone: 'emerald',
      message: {
        en: 'Smart Router cut cost by 77% ($6.80) and slashed latency to 620ms!',
        zh: '智能路由将成本大降 77%（仅 $6.80），平均延迟飞跃至 620ms！',
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        <div className="rounded-xl border border-border/80 bg-surface p-3 text-xs text-ink-secondary">
          {locale === 'zh'
            ? '流量分布：80% 简单分类/翻译 + 20% 深度推理（共 1,000 次请求）'
            : 'Traffic Mix: 80% simple classification + 20% deep reasoning (1,000 requests)'}
        </div>

        {stage >= 1 && (
          <SpotlightTarget active={activeMissionId === 'm6-1-router'} locale={locale}>
            <label className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs sm:text-sm font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={routerOn}
                onChange={(e) => setRouterOn(e.target.checked)}
                className="h-4 w-4 accent-success cursor-pointer"
              />
              <GitBranch className="h-4 w-4 text-accent shrink-0" />
              <span>
                {locale === 'zh'
                  ? '开启智能模型路由 (80% Lite + 20% Reasoning)'
                  : 'Enable Smart Model Router (80% Lite / 20% Reasoning)'}
              </span>
            </label>
          </SpotlightTarget>
        )}

        <SpotlightTarget
          active={activeMissionId === 'm6-1-baseline' || activeMissionId === 'm6-1-optimize'}
          locale={locale}
        >
          <button
            type="button"
            onClick={simulate}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <Play className="h-4 w-4" />
            <span>{locale === 'zh' ? '模拟 1,000 次请求' : 'Simulate 1,000 Requests'}</span>
          </button>
        </SpotlightTarget>
      </div>

      {metrics && (
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border/70 bg-canvas p-4">
          <div className="rounded-xl border border-border/70 bg-surface p-3">
            <p className="text-[11px] font-mono text-ink-secondary">
              {locale === 'zh' ? '总花费' : 'Total Cost'}
            </p>
            <p
              className={`mt-1 text-xl font-extrabold font-mono ${
                metrics.routed ? 'text-success-ink' : 'text-spark-ink'
              }`}
            >
              ${metrics.cost.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-border/70 bg-surface p-3">
            <p className="text-[11px] font-mono text-ink-secondary flex items-center gap-1">
              <Gauge className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '平均延迟' : 'Avg Latency'}</span>
            </p>
            <p
              className={`mt-1 text-xl font-extrabold font-mono ${
                metrics.routed ? 'text-success-ink' : 'text-spark-ink'
              }`}
            >
              {metrics.latencyMs}ms
            </p>
          </div>
        </div>
      )}
    </div>
  );
}