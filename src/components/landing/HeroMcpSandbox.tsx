'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bot,
  Calendar,
  CheckCircle2,
  FileText,
  Globe,
  RotateCcw,
  Server,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useLocale } from '@/i18n/LocaleProvider';
import { UI_COPY } from '@/i18n/dictionary';
import type { LocalizedText } from '@/i18n/types';

type ScenarioId = 'calendar' | 'tasks';

interface TraceStep {
  nodeIndex: number;
  badge: string;
  badgeTone: 'indigo' | 'amber' | 'emerald';
  log: LocalizedText;
}

interface Scenario {
  id: ScenarioId;
  buttonLabel: LocalizedText;
  steps: TraceStep[];
  finalPreview: LocalizedText;
}

const SCENARIOS: Record<ScenarioId, Scenario> = {
  calendar: {
    id: 'calendar',
    buttonLabel: {
      en: 'Check my calendar',
      zh: '查看我的日程',
    },
    steps: [
      {
        nodeIndex: 0,
        badge: 'POST /api/chat',
        badgeTone: 'indigo',
        log: {
          en: 'Browser sends your prompt over HTTPS to the LiteLearn API Server.',
          zh: '浏览器通过 HTTPS 将提问发送到后端 API 服务器。',
        },
      },
      {
        nodeIndex: 1,
        badge: 'Auth OK',
        badgeTone: 'indigo',
        log: {
          en: 'API Server verifies session limits & forwards the prompt + tool list to the AI Model.',
          zh: 'API 服务器校验权限与配额，并将提问与可用工具清单转发给大模型。',
        },
      },
      {
        nodeIndex: 2,
        badge: 'tools/call',
        badgeTone: 'amber',
        log: {
          en: 'AI Model realizes it cannot guess your private schedule—it requests MCP tool "calendar.list".',
          zh: '大模型发现无法凭空猜出你的日程，于是发出 MCP 工具调用请求 "calendar.list"。',
        },
      },
      {
        nodeIndex: 3,
        badge: '200 OK · JSON',
        badgeTone: 'emerald',
        log: {
          en: 'MCP Tool reads today’s events safely and returns structured JSON back to the model.',
          zh: 'MCP 工具安全读取今日日程，并返回结构化 JSON 数据给大模型。',
        },
      },
      {
        nodeIndex: 4,
        badge: '200 OK',
        badgeTone: 'emerald',
        log: {
          en: 'AI Model turns the JSON into a friendly answer and streams it back to your screen.',
          zh: '大模型把 JSON 整理成自然语言回答，实时流式返回到你的浏览器。',
        },
      },
    ],
    finalPreview: {
      en: 'Today (3 events): 10:00 Design Review · 14:00 MCP Demo · 16:30 Sync',
      zh: '今日共 3 项日程：10:00 设计评审 · 14:00 MCP 演示 · 16:30 团队同步',
    },
  },
  tasks: {
    id: 'tasks',
    buttonLabel: {
      en: 'Check project tasks',
      zh: '检查项目待办',
    },
    steps: [
      {
        nodeIndex: 0,
        badge: 'POST /api/chat',
        badgeTone: 'indigo',
        log: {
          en: 'Browser packages your task query as JSON and posts it to the backend API.',
          zh: '浏览器把待办查询打包为 JSON 发送给后端接口。',
        },
      },
      {
        nodeIndex: 1,
        badge: 'Server Guard',
        badgeTone: 'indigo',
        log: {
          en: 'API Server attaches server-only credentials (never exposed to browser) and calls the AI Model.',
          zh: 'API 服务器附带仅保存在服务端的密钥（绝不暴露给前端），随后请求大模型。',
        },
      },
      {
        nodeIndex: 2,
        badge: 'tools/call',
        badgeTone: 'amber',
        log: {
          en: 'AI Model selects MCP tool "tasks.list_open" with filter { priority: "high" }.',
          zh: '大模型选择调用 MCP 工具 "tasks.list_open"，附带参数 { priority: "high" }。',
        },
      },
      {
        nodeIndex: 3,
        badge: '200 OK · JSON',
        badgeTone: 'emerald',
        log: {
          en: 'MCP Server validates read-only permission and returns 2 high-priority items.',
          zh: 'MCP 服务器校验只读权限后，返回 2 条高优先级待办记录。',
        },
      },
      {
        nodeIndex: 4,
        badge: '200 OK',
        badgeTone: 'emerald',
        log: {
          en: 'Verified response delivered to Browser—grounded in live data, zero hallucinations.',
          zh: '基于真实数据生成的回答送达前端——零幻觉、全程可追踪。',
        },
      },
    ],
    finalPreview: {
      en: '2 open priorities: 1) Ship MCP Handshake lab · 2) Audit NEXT_PUBLIC_ env vars',
      zh: '2 项高优待办：1) 上线 MCP 握手实验 · 2) 审计 NEXT_PUBLIC_ 环境变量',
    },
  },
};

export function HeroMcpSandbox() {
  const { t } = useLocale();
  const [scenarioId, setScenarioId] = useState<ScenarioId | null>(null);
  const [activeStep, setActiveStep] = useState<number>(-1);
  const [isRunning, setIsRunning] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const runScenario = (id: ScenarioId) => {
    clearTimers();
    setScenarioId(id);
    setActiveStep(0);
    setIsRunning(true);

    const stepDelays = [550, 1150, 1750, 2350];
    stepDelays.forEach((delay, idx) => {
      const timer = window.setTimeout(() => {
        const nextStep = idx + 1;
        setActiveStep(nextStep);
        if (nextStep === 4) {
          setIsRunning(false);
        }
      }, delay);
      timersRef.current.push(timer);
    });
  };

  const resetSandbox = () => {
    clearTimers();
    setScenarioId(null);
    setActiveStep(-1);
    setIsRunning(false);
  };

  const nodes = [
    { key: 'browser', label: t(UI_COPY.heroSandbox.nodes.browser), Icon: Globe },
    { key: 'api', label: t(UI_COPY.heroSandbox.nodes.api), Icon: Server },
    { key: 'model', label: t(UI_COPY.heroSandbox.nodes.model), Icon: Bot },
    { key: 'mcp', label: t(UI_COPY.heroSandbox.nodes.mcp), Icon: Wrench },
    { key: 'response', label: t(UI_COPY.heroSandbox.nodes.response), Icon: CheckCircle2 },
  ];

  const activeScenario = scenarioId ? SCENARIOS[scenarioId] : null;
  const currentTrace =
    activeScenario && activeStep >= 0 ? activeScenario.steps[activeStep] : null;
  const isDone = activeScenario !== null && activeStep === 4 && !isRunning;

  return (
    <div
      id="hero-sandbox"
      className="rounded-2xl border border-border bg-surface shadow-lg shadow-ink/5 overflow-hidden min-w-0"
    >
      {/* Sandbox Top Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-subtle/70 px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-success shrink-0" />
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-secondary truncate">
            {t(UI_COPY.heroSandbox.eyebrow)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-mono font-semibold ${
              isDone
                ? 'bg-success/15 text-success-ink'
                : isRunning
                ? 'bg-spark/15 text-spark-ink'
                : 'bg-surface text-ink-secondary border border-border'
            }`}
          >
            {isDone
              ? t(UI_COPY.heroSandbox.doneStatus)
              : isRunning
              ? t(UI_COPY.heroSandbox.runningStatus)
              : t(UI_COPY.heroSandbox.idleStatus)}
          </span>
          <button
            type="button"
            onClick={resetSandbox}
            disabled={activeStep < 0}
            className="inline-flex min-h-[36px] sm:min-h-[32px] items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary hover:text-ink disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{t(UI_COPY.heroSandbox.reset)}</span>
          </button>
        </div>
      </div>

      {/* Prompt Triggers */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-spark shrink-0" />
            <span>{t(UI_COPY.heroSandbox.title)}</span>
          </h2>
          <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
            {t(UI_COPY.heroSandbox.subtitle)}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-2">
          <button
            type="button"
            onClick={() => runScenario('calendar')}
            className={`inline-flex min-h-[44px] items-center justify-center sm:justify-start gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              scenarioId === 'calendar'
                ? 'bg-accent text-white shadow-sm'
                : 'bg-accent/10 text-accent hover:bg-accent/20 border border-accent/25'
            }`}
          >
            <Calendar className="h-4 w-4 shrink-0" />
            <span>{t(SCENARIOS.calendar.buttonLabel)}</span>
          </button>
          <button
            type="button"
            onClick={() => runScenario('tasks')}
            className={`inline-flex min-h-[44px] items-center justify-center sm:justify-start gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              scenarioId === 'tasks'
                ? 'bg-accent text-white shadow-sm'
                : 'bg-subtle text-ink hover:bg-border/60 border border-border'
            }`}
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span>{t(SCENARIOS.tasks.buttonLabel)}</span>
          </button>
        </div>

        {/* Phone (< sm): Crisp Vertical Step Flow (never squishes) */}
        <div className="sm:hidden rounded-xl border border-border bg-subtle/50 p-3 space-y-2">
          {nodes.map((node, idx) => {
            const Icon = node.Icon;
            const visited = activeStep >= idx;
            const current = activeStep === idx;
            const stepBadge =
              activeScenario && visited ? activeScenario.steps[idx]?.badge : null;

            return (
              <div
                key={node.key}
                className={`flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 transition-colors ${
                  current
                    ? 'bg-accent/10 ring-1 ring-accent/30'
                    : visited
                    ? 'bg-surface/80'
                    : ''
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border shrink-0 transition-colors ${
                      current
                        ? 'border-accent bg-accent text-white'
                        : visited
                        ? 'border-success/50 bg-success/15 text-success-ink'
                        : 'border-border bg-surface text-ink-secondary'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span
                    className={`text-xs font-semibold truncate ${
                      visited ? 'text-ink' : 'text-ink-secondary'
                    }`}
                  >
                    {node.label}
                  </span>
                </div>
                <span className="shrink-0">
                  {stepBadge ? (
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-mono font-semibold whitespace-nowrap ${
                        idx === 2
                          ? 'bg-spark/15 text-spark-ink'
                          : idx >= 3
                          ? 'bg-success/15 text-success-ink'
                          : 'bg-accent/15 text-accent'
                      }`}
                    >
                      {stepBadge}
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono text-ink-secondary/45">
                      —
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {/* iPad & Computer (sm+): Horizontal 5-Node Packet Pipeline */}
        <div className="hidden sm:block relative rounded-xl border border-border bg-subtle/50 p-4">
          <div className="grid grid-cols-5 gap-2.5 items-start">
            {nodes.map((node, idx) => {
              const Icon = node.Icon;
              const visited = activeStep >= idx;
              const current = activeStep === idx;
              const stepBadge =
                activeScenario && visited ? activeScenario.steps[idx]?.badge : null;

              return (
                <div
                  key={node.key}
                  className="relative flex flex-col items-center text-center min-w-0"
                >
                  <motion.div
                    animate={{
                      scale: current ? 1.07 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                      current
                        ? 'border-accent bg-accent text-white shadow-md shadow-accent/25'
                        : visited
                        ? 'border-success/50 bg-success/15 text-success-ink'
                        : 'border-border bg-surface text-ink-secondary'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </motion.div>

                  <span
                    className={`mt-2 text-xs font-semibold leading-tight break-words max-w-full ${
                      visited ? 'text-ink' : 'text-ink-secondary'
                    }`}
                  >
                    {node.label}
                  </span>

                  <span className="mt-1.5 min-h-[20px] inline-flex items-center">
                    {stepBadge ? (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-mono font-semibold whitespace-nowrap ${
                          idx === 2
                            ? 'bg-spark/15 text-spark-ink'
                            : idx >= 3
                            ? 'bg-success/15 text-success-ink'
                            : 'bg-accent/15 text-accent'
                        }`}
                      >
                        {stepBadge}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-ink-secondary/40">
                        —
                      </span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Response Preview when done */}
        {isDone && activeScenario && (
          <div className="rounded-xl border border-success/30 bg-success/10 px-3.5 py-2.5 flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-success-ink shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="font-mono text-[11px] font-semibold text-success-ink">
                  200 OK
                </span>
                <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-surface border border-border text-ink-secondary">
                  tools/call
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-ink break-words">
                {t(activeScenario.finalPreview)}
              </p>
            </div>
          </div>
        )}

        {/* "What just happened?" Event Log Strip */}
        <div className="rounded-xl border border-border bg-canvas px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
              {t(UI_COPY.heroSandbox.whatHappened)}
            </span>
            {currentTrace && (
              <span className="font-mono text-[11px] font-semibold text-accent">
                {currentTrace.badge}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-ink leading-relaxed">
            {currentTrace
              ? t(currentTrace.log)
              : t(UI_COPY.heroSandbox.idleLog)}
          </p>
        </div>
      </div>
    </div>
  );
}