'use client';

import React, { useEffect, useState } from 'react';
import { AlertOctagon, Play, ShieldCheck } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

export function AgentLoopSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [maxSteps, setMaxSteps] = useState<'unlimited' | 4>('unlimited');
  const [runReport, setRunReport] = useState<{
    steps: number;
    cost: string;
    haltedSafely: boolean;
    trace: string[];
  } | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setMaxSteps('unlimited');
    setRunReport(null);
  }, [resetSignal]);

  useEffect(() => {
    if (maxSteps === 4) onMissionComplete('m4-3-cap');
    onStateSummaryChange(
      `Unit 4.3: maxSteps=${maxSteps}, lastSteps=${runReport?.steps ?? 0}`
    );
  }, [maxSteps, runReport?.steps, onMissionComplete, onStateSummaryChange]);

  const runAgent = () => {
    if (maxSteps === 'unlimited') {
      setRunReport({
        steps: 18,
        cost: '$4.50',
        haltedSafely: false,
        trace: [
          'Step 1: Thought → search_docs("missing_id") → Obs: []',
          'Step 2: Thought → retry search_docs("missing_id") → Obs: []',
          '... (15 repeated tool cycles burning context tokens)',
          'Step 18: Budget exhausted ($4.50) · Timeout 504!',
        ],
      });
      onMissionComplete('m4-3-runaway');
      onLogChange?.({
        status: 'Runaway Loop ($4.50)',
        tone: 'danger',
        message: {
          en: 'No step limit! The agent looped 18 times on an empty tool result and burned $4.50.',
          zh: '未设步数上限！Agent 对着空返回反复循环 18 次，瞬间烧掉 $4.50。',
        },
      });
      return;
    }

    setRunReport({
      steps: 4,
      cost: '$0.04',
      haltedSafely: true,
      trace: [
        'Step 1: Thought → search_docs("missing_id") → Obs: []',
        'Step 2: Thought → search_docs("alt_keyword") → Obs: []',
        'Step 3: Thought → verify_index() → Obs: not found',
        'Step 4: Circuit Breaker (maxSteps=4) → Polite Fallback Returned ($0.04)',
      ],
    });
    onMissionComplete('m4-3-safe');
    onLogChange?.({
      status: 'Stopped at Step 4 ($0.04)',
      tone: 'emerald',
      message: {
        en: 'maxSteps=4 halted the runaway loop cleanly and returned a safe fallback for $0.04!',
        zh: 'maxSteps=4 熔断器在第 4 步优雅止损，仅花费 $0.04 并给出礼貌降级回复！',
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        {stage >= 1 && (
          <SpotlightTarget active={activeMissionId === 'm4-3-cap'} locale={locale}>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMaxSteps('unlimited')}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                  maxSteps === 'unlimited'
                    ? 'border-danger/50 bg-danger/10 text-danger-ink'
                    : 'border-border/80 bg-surface text-ink-secondary'
                }`}
              >
                {locale === 'zh' ? '无限制 (危险)' : 'Unlimited (Risky)'}
              </button>
              <button
                type="button"
                onClick={() => setMaxSteps(4)}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                  maxSteps === 4
                    ? 'border-success/50 bg-success/15 text-success-ink'
                    : 'border-border/80 bg-surface text-ink-secondary'
                }`}
              >
                maxSteps = 4 (Safe)
              </button>
            </div>
          </SpotlightTarget>
        )}

        <SpotlightTarget
          active={activeMissionId === 'm4-3-runaway' || activeMissionId === 'm4-3-safe'}
          locale={locale}
        >
          <button
            type="button"
            onClick={runAgent}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <Play className="h-4 w-4" />
            <span>{locale === 'zh' ? '启动 Agent' : 'Run Agent'}</span>
          </button>
        </SpotlightTarget>
      </div>

      {runReport && (
        <div
          className={`rounded-2xl border p-4 space-y-2.5 ${
            runReport.haltedSafely
              ? 'border-success/40 bg-success/10'
              : 'border-danger/40 bg-danger/10'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-mono font-bold">
            <span
              className={`inline-flex items-center gap-1.5 ${
                runReport.haltedSafely ? 'text-success-ink' : 'text-danger-ink'
              }`}
            >
              {runReport.haltedSafely ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <AlertOctagon className="h-4 w-4" />
              )}
              <span>
                {runReport.steps} steps · Cost: {runReport.cost}
              </span>
            </span>
          </div>

          <div className="rounded-xl border border-border/70 bg-surface p-3 space-y-1 font-mono text-[11px] text-ink">
            {runReport.trace.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}