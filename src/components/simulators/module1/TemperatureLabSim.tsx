'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Flame, Play, ShieldCheck, XCircle } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

export function TemperatureLabSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [temperature, setTemperature] = useState(0.7);
  const [schemaMode, setSchemaMode] = useState(false);
  const [lastOutput, setLastOutput] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'idle' | 'ok' | 'error'>('idle');

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setTemperature(0.7);
    setSchemaMode(false);
    setLastOutput(null);
    setStatusKind('idle');
  }, [resetSignal]);

  useEffect(() => {
    onStateSummaryChange(
      `Unit 1.2: temperature=${temperature.toFixed(1)}, schemaMode=${schemaMode}, status=${statusKind}`
    );
  }, [temperature, schemaMode, statusKind, onStateSummaryChange]);

  const runModel = () => {
    if (schemaMode) {
      const validJson = JSON.stringify(
        {
          product: 'LiteLearn Lifetime',
          priceUsd: 49,
          confidence: temperature <= 0.3 ? 'high' : 'schema-locked',
        },
        null,
        2
      );
      setLastOutput(validJson);
      setStatusKind('ok');
      onMissionComplete('m1-2-schema');
      onLogChange?.({
        status: '200 OK · Valid JSON',
        tone: 'emerald',
        message: {
          en: 'Schema Mode enforced valid JSON structure—zero syntax errors.',
          zh: '结构化 Schema 模式强制约束输出字段，返回 200 OK 合法 JSON。',
        },
      });
      return;
    }

    if (temperature >= 1.2) {
      const broken = `{\n  "product": "LiteLearn Dragon Pro",\n  "priceUsd": 999, // invented!\n  "bonus": "free Mars ticket"\n  "valid": oops_missing_comma\n}`;
      setLastOutput(broken);
      setStatusKind('error');
      onMissionComplete('m1-2-high');
      onLogChange?.({
        status: 'JSON Parse Error',
        tone: 'danger',
        message: {
          en: `At Temperature ${temperature.toFixed(1)}, creative sampling invented fake prices and broke JSON syntax.`,
          zh: `Temperature 达到 ${temperature.toFixed(1)}，模型编造了虚假价格并写坏了 JSON 语法。`,
        },
      });
      return;
    }

    if (temperature <= 0.2) {
      const clean = `{\n  "product": "LiteLearn Lifetime",\n  "priceUsd": 49\n}`;
      setLastOutput(clean);
      setStatusKind('ok');
      onMissionComplete('m1-2-low');
      onLogChange?.({
        status: 'Deterministic Output',
        tone: 'emerald',
        message: {
          en: `At Temperature ${temperature.toFixed(1)}, the model picked top-probability tokens consistently.`,
          zh: `Temperature 为 ${temperature.toFixed(1)}，模型稳定选取最高概率词元，输出一致。`,
        },
      });
      return;
    }

    setLastOutput(`{\n  "product": "LiteLearn Builder Plan",\n  "priceUsd": 49\n}`);
    setStatusKind('ok');
    onLogChange?.({
      status: 'Moderate Variance',
      tone: 'amber',
      message: {
        en: 'Balanced temperature: try 1.2+ to break JSON or 0.2 to stabilize.',
        zh: '当前处于中等随机度：试着拉到 1.2+ 看它出错，或降到 0.2 观察稳定效果。',
      },
    });
  };

  const sliderNeedsSpotlight =
    activeMissionId === 'm1-2-high' || activeMissionId === 'm1-2-low';

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3.5">
        <SpotlightTarget
          active={sliderNeedsSpotlight}
          locale={locale}
          badge={
            activeMissionId === 'm1-2-high'
              ? { en: 'Slide ≥ 1.2 + Run', zh: '拉到 ≥ 1.2 并运行' }
              : { en: 'Slide ≤ 0.2 + Run', zh: '降到 ≤ 0.2 并运行' }
          }
          className="rounded-xl bg-surface p-3 space-y-2 border border-border/70"
        >
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="temp-slider" className="text-xs font-bold text-ink flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-spark-ink" />
              <span>Temperature: {temperature.toFixed(1)}</span>
            </label>
            <span className="font-mono text-xs text-ink-secondary">
              {temperature <= 0.2
                ? locale === 'zh'
                  ? '严谨确定'
                  : 'Deterministic'
                : temperature >= 1.2
                ? locale === 'zh'
                  ? '高危放飞'
                  : 'Chaotic'
                : locale === 'zh'
                ? '平衡模式'
                : 'Balanced'}
            </span>
          </div>

          <input
            id="temp-slider"
            type="range"
            min={0}
            max={1.5}
            step={0.1}
            value={temperature}
            onChange={(e) => setTemperature(Number(e.target.value))}
            className="w-full accent-accent cursor-pointer"
          />

          {stage >= 1 && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTemperature(0.1)}
                className="min-h-[34px] rounded-lg border border-border/80 bg-canvas px-2.5 py-1 text-[11px] font-mono font-semibold text-ink hover:border-accent cursor-pointer"
              >
                0.1 {locale === 'zh' ? '严谨' : 'Strict'}
              </button>
              <button
                type="button"
                onClick={() => setTemperature(1.4)}
                className="min-h-[34px] rounded-lg border border-border/80 bg-canvas px-2.5 py-1 text-[11px] font-mono font-semibold text-ink hover:border-accent cursor-pointer"
              >
                1.4 {locale === 'zh' ? '放飞' : 'Chaotic'}
              </button>
            </div>
          )}
        </SpotlightTarget>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {stage >= 2 ? (
            <SpotlightTarget active={activeMissionId === 'm1-2-schema'} locale={locale}>
              <label className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs sm:text-sm font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={schemaMode}
                  onChange={(e) => setSchemaMode(e.target.checked)}
                  className="h-4 w-4 accent-accent rounded cursor-pointer"
                />
                <ShieldCheck className="h-4 w-4 text-success-ink" />
                <span>
                  {locale === 'zh'
                    ? '强制 JSON Schema 模式'
                    : 'Enforce JSON Schema'}
                </span>
              </label>
            </SpotlightTarget>
          ) : (
            <span className="text-xs text-ink-secondary">
              {locale === 'zh' ? '调整上方滑块后点击运行' : 'Dial the slider, then press Run'}
            </span>
          )}

          <button
            type="button"
            onClick={runModel}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer shadow-xs"
          >
            <Play className="h-4 w-4" />
            <span>{locale === 'zh' ? '运行模型' : 'Run Model'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-ink-secondary">
            {locale === 'zh' ? '模型原始输出' : 'Raw Model Output'}
          </span>
          {statusKind === 'ok' && (
            <span className="inline-flex items-center gap-1 text-success-ink font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" /> 200 OK · Valid JSON
            </span>
          )}
          {statusKind === 'error' && (
            <span className="inline-flex items-center gap-1 text-danger-ink font-semibold">
              <XCircle className="h-3.5 w-3.5" /> SyntaxError: Invalid JSON
            </span>
          )}
        </div>

        <pre className="rounded-xl border border-border/70 bg-surface p-3.5 text-xs font-mono text-ink overflow-x-auto leading-relaxed">
          {lastOutput ??
            (locale === 'zh'
              ? '// 调节上方滑块后点击“运行模型”'
              : '// Adjust controls above and click "Run Model"')}
        </pre>
      </div>
    </div>
  );
}