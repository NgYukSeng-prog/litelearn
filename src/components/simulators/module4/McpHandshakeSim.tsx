'use client';

import React, { useEffect, useState } from 'react';
import { Cable, CheckCircle2, ListChecks, PlugZap } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

export function McpHandshakeSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [archMode, setArchMode] = useState<'chaos' | 'mcp'>('chaos');
  const [initialized, setInitialized] = useState(false);
  const [toolsListed, setToolsListed] = useState(false);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setArchMode('chaos');
    setInitialized(false);
    setToolsListed(false);
  }, [resetSignal]);

  useEffect(() => {
    onStateSummaryChange(
      `Unit 4.1: archMode=${archMode}, initialized=${initialized}, toolsListed=${toolsListed}`
    );
  }, [archMode, initialized, toolsListed, onStateSummaryChange]);

  const switchToMcp = () => {
    setArchMode('mcp');
    onMissionComplete('m4-1-usbc');
    onLogChange?.({
      status: 'M + N (USB-C)',
      tone: 'emerald',
      message: {
        en: 'MCP replaces 12 custom connectors (3×4) with 7 standardized plugs (3+4)!',
        zh: 'MCP 用统一标准把 12 条混乱连线 (3×4) 简化成 7 个即插即用接口 (3+4)！',
      },
    });
  };

  const sendInitialize = () => {
    setArchMode('mcp');
    setInitialized(true);
    onMissionComplete('m4-1-init');
    onLogChange?.({
      status: '200 OK · initialized',
      tone: 'indigo',
      message: {
        en: 'MCP Host & Server agreed on protocolVersion "2025-03-26" and tools capability.',
        zh: 'MCP 宿主与服务端完成 initialize 握手，协商一致协议版本与工具能力。',
      },
    });
  };

  const sendToolsList = () => {
    setArchMode('mcp');
    setInitialized(true);
    setToolsListed(true);
    onMissionComplete('m4-1-list');
    onLogChange?.({
      status: 'tools/list · 3 tools',
      tone: 'emerald',
      message: {
        en: 'Host dynamically discovered 3 tools: calendar.list, orders.read, email.send.',
        zh: '宿主动态获取了 3 个可用工具契约：calendar.list、orders.read 与 email.send。',
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        <SpotlightTarget active={activeMissionId === 'm4-1-usbc'} locale={locale}>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setArchMode('chaos')}
              className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                archMode === 'chaos'
                  ? 'border-danger/50 bg-danger/10 text-danger-ink'
                  : 'border-border/80 bg-surface text-ink-secondary'
              }`}
            >
              {locale === 'zh' ? '旧时代：M × N 混乱连线 (12)' : 'Legacy: M × N Chaos (12)'}
            </button>
            <button
              type="button"
              onClick={switchToMcp}
              className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                archMode === 'mcp'
                  ? 'border-success/50 bg-success/15 text-success-ink'
                  : 'border-border/80 bg-surface text-ink-secondary'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Cable className="h-3.5 w-3.5" />
                <span>{locale === 'zh' ? '切换为 MCP USB-C 标准' : 'Switch to MCP Standard'}</span>
              </span>
            </button>
          </div>
        </SpotlightTarget>

        {stage >= 1 && (
          <div className="flex flex-wrap gap-2">
            <SpotlightTarget active={activeMissionId === 'm4-1-init'} locale={locale} className="flex-1 min-w-[160px]">
              <button
                type="button"
                onClick={sendInitialize}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover cursor-pointer"
              >
                <PlugZap className="h-4 w-4" />
                <span>{locale === 'zh' ? '1. 发送 initialize' : '1. Send initialize'}</span>
              </button>
            </SpotlightTarget>

            {stage >= 2 && (
              <SpotlightTarget active={activeMissionId === 'm4-1-list'} locale={locale} className="flex-1 min-w-[160px]">
                <button
                  type="button"
                  onClick={sendToolsList}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-accent bg-surface px-3.5 py-2 text-xs font-semibold text-accent hover:bg-accent/10 cursor-pointer"
                >
                  <ListChecks className="h-4 w-4" />
                  <span>{locale === 'zh' ? '2. 发送 tools/list' : '2. Send tools/list'}</span>
                </button>
              </SpotlightTarget>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-3">
        <div className="rounded-xl border border-border/70 bg-surface p-3.5 text-xs space-y-1.5">
          <p className="font-mono font-bold text-ink">
            {archMode === 'chaos'
              ? '3 AI Hosts × 4 Tools = 12 custom connectors (brittle!)'
              : '3 AI Hosts + 4 MCP Servers = 7 standard plugs (USB-C for AI!)'}
          </p>
          <p className="text-ink-secondary">
            {archMode === 'chaos'
              ? locale === 'zh'
                ? '每新增一个模型或工具，都要重写全套对接代码。'
                : 'Every new model or tool forces teams to rewrite every pairwise connector.'
              : locale === 'zh'
              ? '只要都说 MCP JSON-RPC 标准语言，新工具即插即用。'
              : 'Every compliant host talks to every MCP server over one shared JSON-RPC protocol.'}
          </p>
        </div>

        {initialized && stage >= 1 && (
          <pre className="rounded-xl border border-border/70 bg-surface p-3 text-[11px] font-mono text-ink overflow-x-auto">
{`// JSON-RPC initialize → 200 OK
{ "protocolVersion": "2025-03-26", "capabilities": { "tools": { "listChanged": true } } }`}
          </pre>
        )}

        {toolsListed && stage >= 2 && (
          <div className="rounded-xl border border-success/35 bg-success/10 p-3 space-y-1.5 text-xs font-mono">
            <p className="font-bold text-success-ink flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> tools/list Discovered 3 Schemas:
            </p>
            <p className="text-ink">• calendar.list (read-only)</p>
            <p className="text-ink">• orders.read (read-only)</p>
            <p className="text-ink">• email.send (write · requires approval)</p>
          </div>
        )}
      </div>
    </div>
  );
}