'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Cpu, FilePlus2, Languages } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

const EN_PRESET = 'Summarize our Q4 product launch roadmap and highlight MCP risks.';
const ZH_PRESET = '请总结我们第四季度的产品发布路线图，并标出 MCP 接入风险。';

function tokenizePreview(text: string): string[] {
  if (!text.trim()) return [];
  const chunks: string[] = [];
  const regex = /[\u4e00-\u9fff]|[A-Za-z0-9]+|[^\s\w\u4e00-\u9fff]+|\s+/g;
  const matches = text.match(regex) ?? [];
  for (const m of matches) {
    if (/^\s+$/.test(m)) continue;
    if (/[\u4e00-\u9fff]/.test(m)) {
      chunks.push(m);
    } else if (m.length > 6) {
      chunks.push(m.slice(0, 4), m.slice(4));
    } else {
      chunks.push(m);
    }
  }
  return chunks;
}

export function TokenizerBudgeterSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [promptText, setPromptText] = useState(EN_PRESET);
  const [historyTokens, setHistoryTokens] = useState(2400);
  const [modelTier, setModelTier] = useState<'lite' | 'frontier'>('lite');

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setPromptText(EN_PRESET);
    setHistoryTokens(2400);
    setModelTier('lite');
  }, [resetSignal]);

  const tokens = useMemo(() => tokenizePreview(promptText), [promptText]);
  const hasChinese = /[\u4e00-\u9fff]/.test(promptText);

  const windowCapacity = 8192;
  const totalTokens = historyTokens + tokens.length;
  const fillPct = Math.min(120, Math.round((totalTokens / windowCapacity) * 100));
  const isOverflow = fillPct >= 85;

  const pricePerMillion = modelTier === 'lite' ? 0.1 : 3.0;
  const monthlyEstimate = ((totalTokens * 100_000) / 1_000_000) * pricePerMillion;

  useEffect(() => {
    if (hasChinese) onMissionComplete('m1-1-zh');
  }, [hasChinese, onMissionComplete]);

  useEffect(() => {
    if (isOverflow) onMissionComplete('m1-1-overflow');
  }, [isOverflow, onMissionComplete]);

  useEffect(() => {
    onStateSummaryChange(
      `Unit 1.1: promptTokens=${tokens.length}, hasChinese=${hasChinese}, contextFill=${fillPct}%, model=${modelTier}`
    );
  }, [tokens.length, hasChinese, fillPct, modelTier, onStateSummaryChange]);

  const selectModel = (next: 'lite' | 'frontier') => {
    setModelTier(next);
    onMissionComplete('m1-1-model');
    onLogChange?.({
      status: next === 'lite' ? 'Lite $0.10/1M' : 'Frontier $3.00/1M',
      tone: next === 'lite' ? 'emerald' : 'amber',
      message: {
        en:
          next === 'lite'
            ? 'Switched to Lite model: ~30x lower token cost for routine tasks.'
            : 'Switched to Frontier model: higher reasoning capability at 30x token cost.',
        zh:
          next === 'lite'
            ? '已切换至 Lite 轻量模型：常规任务每百万 Token 成本降低约 30 倍。'
            : '已切换至 Frontier 旗舰模型：推理能力更强，但百万 Token 账单显著上升。',
      },
    });
  };

  const applyPreset = (kind: 'en' | 'zh') => {
    const nextText = kind === 'zh' ? ZH_PRESET : EN_PRESET;
    setPromptText(nextText);
    onLogChange?.({
      status: kind === 'zh' ? 'ZH Tokens' : 'EN Tokens',
      tone: 'indigo',
      message: {
        en:
          kind === 'zh'
            ? 'Chinese characters tokenize individually, changing token count vs English.'
            : 'English splits into common words and sub-word pieces.',
        zh:
          kind === 'zh'
            ? '中文通常按单字或短词切分 Token，数量与英文表达明显不同。'
            : '英文按常见词或词根切分 Token，可与中文数量直接对比。',
      },
    });
  };

  const pasteLongPdf = () => {
    setHistoryTokens(7600);
    onLogChange?.({
      status: '93% FULL',
      tone: 'danger',
      message: {
        en: 'Context window passed 85%—older messages are pushed out and forgotten.',
        zh: '上下文占用突破 85%——最早的对话内容即将被截断遗忘。',
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset('en')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-subtle cursor-pointer"
            >
              <Languages className="h-3.5 w-3.5 text-accent" />
              <span>EN Prompt</span>
            </button>

            <SpotlightTarget active={activeMissionId === 'm1-1-zh'} locale={locale}>
              <button
                type="button"
                onClick={() => applyPreset('zh')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-subtle cursor-pointer"
              >
                <Languages className="h-3.5 w-3.5 text-spark-ink" />
                <span>中文 Prompt</span>
              </button>
            </SpotlightTarget>
          </div>

          {stage >= 2 && (
            <SpotlightTarget active={activeMissionId === 'm1-1-model'} locale={locale}>
              <div className="inline-flex rounded-xl border border-border/80 bg-surface p-1">
                <button
                  type="button"
                  onClick={() => selectModel('lite')}
                  className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                    modelTier === 'lite'
                      ? 'bg-accent text-white shadow-xs'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  Lite ($0.10/1M)
                </button>
                <button
                  type="button"
                  onClick={() => selectModel('frontier')}
                  className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                    modelTier === 'frontier'
                      ? 'bg-accent text-white shadow-xs'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  Frontier ($3.00/1M)
                </button>
              </div>
            </SpotlightTarget>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="tokenizer-input"
            className="flex items-center justify-between text-xs font-semibold text-ink"
          >
            <span>{locale === 'zh' ? '输入或修改提示词' : 'Prompt text'}</span>
            <span className="font-mono text-accent font-bold">{tokens.length} tokens</span>
          </label>
          <textarea
            id="tokenizer-input"
            rows={stage >= 1 ? 2 : 3}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            className="w-full rounded-xl border border-border/80 bg-surface px-3.5 py-2.5 text-ink focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-4">
        <div className="space-y-2">
          <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-secondary">
            {locale === 'zh' ? 'Token 切片视图' : 'Live Token Chunks'}
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {tokens.map((tok, idx) => (
              <span
                key={`${idx}-${tok}`}
                className={`rounded-lg px-2 py-0.5 font-mono text-xs border ${
                  idx % 3 === 0
                    ? 'bg-accent/10 border-accent/25 text-ink'
                    : idx % 3 === 1
                    ? 'bg-spark/15 border-spark/30 text-ink'
                    : 'bg-success/10 border-success/25 text-ink'
                }`}
              >
                {tok}
              </span>
            ))}
          </div>
        </div>

        {stage >= 1 && (
          <SpotlightTarget
            active={activeMissionId === 'm1-1-overflow'}
            locale={locale}
            className="rounded-xl border border-border/70 bg-surface p-3.5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <Cpu className="h-4 w-4 text-accent" />
                <span>
                  {locale === 'zh' ? '上下文窗口占用 (8,192 上限)' : 'Context Window (8,192 max)'}
                </span>
              </div>
              <button
                type="button"
                onClick={pasteLongPdf}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border/80 bg-subtle px-3 py-1 text-xs font-semibold text-ink hover:border-accent cursor-pointer"
              >
                <FilePlus2 className="h-3.5 w-3.5 text-accent" />
                <span>{locale === 'zh' ? '+ 粘贴长篇 PDF' : '+ Paste Long PDF'}</span>
              </button>
            </div>

            <input
              type="range"
              min={400}
              max={8800}
              step={200}
              value={historyTokens}
              onChange={(e) => setHistoryTokens(Number(e.target.value))}
              aria-label="Chat history token size"
              className="w-full accent-accent cursor-pointer"
            />

            <div className="h-2.5 w-full rounded-full bg-subtle overflow-hidden">
              <div
                className={`h-full transition-all ${
                  fillPct >= 100
                    ? 'bg-danger'
                    : isOverflow
                    ? 'bg-spark'
                    : 'bg-success'
                }`}
                style={{ width: `${Math.min(100, fillPct)}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className={isOverflow ? 'text-danger-ink font-bold' : 'text-ink-secondary'}>
                {totalTokens.toLocaleString()} / {windowCapacity.toLocaleString()} ({fillPct}%)
              </span>
              {stage >= 2 && (
                <span className="text-ink font-semibold">
                  {locale === 'zh' ? '十万次调用：' : '100K runs: '}${monthlyEstimate.toFixed(2)}
                </span>
              )}
            </div>

            {isOverflow && (
              <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 p-2.5 text-xs text-danger-ink">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  {locale === 'zh'
                    ? '记忆溢出预警：上下文超过 85%，最早的聊天内容即将被遗忘！'
                    : 'Memory Overflow Warning: early messages are being truncated and forgotten.'}
                </span>
              </div>
            )}
          </SpotlightTarget>
        )}
      </div>
    </div>
  );
}