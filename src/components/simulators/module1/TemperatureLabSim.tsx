'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Flame, Play, ShieldCheck, XCircle } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';

export function TemperatureLabSim({
  locale,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [temperature, setTemperature] = useState(0.7);
  const [schemaMode, setSchemaMode] = useState(false);
  const [lastOutput, setLastOutput] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'idle' | 'ok' | 'error'>('idle');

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
          en: 'Schema Mode enforced valid JSON structure—zero syntax errors even under load.',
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
        en: 'Balanced temperature: slightly varied wording. Try 1.3+ to break it or 0.1 to lock it.',
        zh: '当前处于中等随机度：试着拉到 1.3+ 看它出错，或降到 0.1 观察稳定效果。',
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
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
                : 'Chaotic / Creative'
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

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex min-h-[44px] items-center gap-2.5 text-xs sm:text-sm font-medium text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={schemaMode}
              onChange={(e) => setSchemaMode(e.target.checked)}
              className="h-4 w-4 accent-accent rounded cursor-pointer"
            />
            <ShieldCheck className="h-4 w-4 text-success-ink" />
            <span>
              {locale === 'zh'
                ? '强制 JSON Schema 模式 (Output.object)'
                : 'Enforce JSON Schema (Output.object)'}
            </span>
          </label>

          <button
            type="button"
            onClick={runModel}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <Play className="h-4 w-4" />
            <span>{locale === 'zh' ? '运行模型' : 'Run Model'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-subtle/60 p-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-ink-secondary">
            {locale === 'zh' ? '模型原始响应' : 'Raw Model Output'}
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

        <pre className="rounded-xl border border-border bg-canvas p-3 text-xs font-mono text-ink overflow-x-auto leading-relaxed">
          {lastOutput ??
            (locale === 'zh'
              ? '// 拖动上方 Temperature 滑块并点击“运行模型”'
              : '// Adjust Temperature above and click "Run Model"')}
        </pre>
      </div>
    </div>
  );
}