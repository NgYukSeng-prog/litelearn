'use client';

import React, { useEffect, useState } from 'react';
import type { SimulatorProps } from '@/curriculum/types';
import { TokenizerBudgeterSim } from './module1/TokenizerBudgeterSim';
import { TemperatureLabSim } from './module1/TemperatureLabSim';
import { PromptGuardrailSim } from './module1/PromptGuardrailSim';
import { HttpInspectorSim } from './module2/HttpInspectorSim';
import { PriceTamperSim } from './module2/PriceTamperSim';
import { JsonContractSim } from './module2/JsonContractSim';
import { Layers, Play } from 'lucide-react';

function ArchitectureBlueprintSim({
  locale,
  onStateSummaryChange,
  onLogChange,
}: SimulatorProps) {
  const [activeLayer, setActiveLayer] = useState(0);
  const layers = [
    { en: 'Client Request', zh: '前端发起请求' },
    { en: 'Auth & Policy Gate', zh: '鉴权与安全护栏' },
    { en: 'AI / Data Layer', zh: '模型 / 数据检索层' },
    { en: 'Verified Response', zh: '校验后安全返回' },
  ];

  useEffect(() => {
    onStateSummaryChange(`Architecture preview layer=${activeLayer + 1}/4`);
  }, [activeLayer, onStateSummaryChange]);

  const stepNext = () => {
    const next = (activeLayer + 1) % layers.length;
    setActiveLayer(next);
    onLogChange?.({
      status: `Layer ${next + 1}/4`,
      tone: 'indigo',
      message: {
        en: `Inspecting stack stage: ${layers[next].en}.`,
        zh: `正在查看系统层级：${layers[next].zh}。`,
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-ink">
            <Layers className="h-4 w-4 text-accent" />
            <span>
              {locale === 'zh' ? '系统架构预览流水线' : 'Architecture Flow Preview'}
            </span>
          </span>
          <button
            type="button"
            onClick={stepNext}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{locale === 'zh' ? '步进下一层' : 'Step Layer'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {layers.map((layer, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveLayer(idx)}
              className={`min-h-[56px] rounded-xl border p-3 text-left text-xs font-semibold transition-colors cursor-pointer ${
                activeLayer === idx
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-border bg-canvas text-ink-secondary hover:text-ink'
              }`}
            >
              <span className="block font-mono text-[10px] opacity-75">
                0{idx + 1}
              </span>
              <span className="mt-1 block">
                {locale === 'zh' ? layer.zh : layer.en}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export const SIMULATOR_REGISTRY: Record<
  string,
  React.ComponentType<SimulatorProps>
> = {
  'tokenizer-budgeter': TokenizerBudgeterSim,
  'temperature-lab': TemperatureLabSim,
  'prompt-guardrail': PromptGuardrailSim,
  'http-inspector': HttpInspectorSim,
  'price-tamper': PriceTamperSim,
  'json-contract': JsonContractSim,
};

export function resolveSimulatorComponent(
  simulatorId: string
): React.ComponentType<SimulatorProps> {
  return SIMULATOR_REGISTRY[simulatorId] ?? ArchitectureBlueprintSim;
}