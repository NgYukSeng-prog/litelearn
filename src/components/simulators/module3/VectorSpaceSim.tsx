'use client';

import React, { useEffect, useState } from 'react';
import { Compass, Search } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

type QueryPreset = 'cancel' | 'mcp_zh';

const DOC_POINTS = [
  {
    id: 'refund',
    label: { en: '14-Day Refund Policy', zh: '14 天无忧退款条款' },
    x: 24,
    y: 26,
    keywords: ['refund', 'policy', '14'],
    scores: { cancel: 0.91, mcp_zh: 0.14 },
  },
  {
    id: 'mcp-guide',
    label: { en: 'Connect Calendar via MCP', zh: '通过 MCP 连接日历工具' },
    x: 78,
    y: 30,
    keywords: ['calendar', 'protocol'],
    scores: { cancel: 0.18, mcp_zh: 0.93 },
  },
  {
    id: 'jwt-auth',
    label: { en: 'JWT Session Security', zh: 'JWT 会话安全校验' },
    x: 52,
    y: 78,
    keywords: ['jwt', 'session'],
    scores: { cancel: 0.22, mcp_zh: 0.25 },
  },
];

export function VectorSpaceSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [mode, setMode] = useState<'keyword' | 'vector'>('keyword');
  const [queryId, setQueryId] = useState<QueryPreset>('cancel');
  const [hasSearched, setHasSearched] = useState(false);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setMode('keyword');
    setQueryId('cancel');
    setHasSearched(false);
  }, [resetSignal]);

  useEffect(() => {
    onStateSummaryChange(
      `Unit 3.2: mode=${mode}, query=${queryId}, hasSearched=${hasSearched}`
    );
  }, [mode, queryId, hasSearched, onStateSummaryChange]);

  const queryDot =
    queryId === 'cancel' ? { x: 28, y: 31 } : { x: 73, y: 34 };

  const runSearch = (nextMode = mode, nextQuery = queryId) => {
    setHasSearched(true);
    if (nextMode === 'keyword') {
      onMissionComplete('m3-2-keyword');
      onLogChange?.({
        status: '0 Keyword Hits',
        tone: 'amber',
        message: {
          en: 'Exact keyword search missed "14-Day Refund Policy" because the query used "cancel subscription".',
          zh: '字面关键词搜索未命中“14 天退款条款”，因为提问词和原文用词不同。',
        },
      });
      return;
    }

    if (nextQuery === 'mcp_zh') {
      onMissionComplete('m3-2-query');
      onLogChange?.({
        status: '0.93 Cross-Lang Match',
        tone: 'emerald',
        message: {
          en: 'Vector embeddings matched Chinese "如何连接日历工具" directly to English MCP docs (0.93)!',
          zh: '向量检索将中文提问直接匹配到英文 MCP 日历文档（相似度 0.93）！',
        },
      });
    } else {
      onMissionComplete('m3-2-vector');
      onLogChange?.({
        status: '0.91 Vector Match',
        tone: 'emerald',
        message: {
          en: 'Vector cosine similarity matched "cancel subscription" to "14-Day Refund Policy" (0.91)!',
          zh: '向量余弦相似度成功理解意图，将“取消订阅”匹配到“退款条款”（0.91）！',
        },
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {stage >= 1 ? (
            <SpotlightTarget active={activeMissionId === 'm3-2-vector'} locale={locale}>
              <div className="inline-flex rounded-xl border border-border/80 bg-surface p-1">
                <button
                  type="button"
                  onClick={() => setMode('keyword')}
                  className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                    mode === 'keyword'
                      ? 'bg-accent text-white'
                      : 'text-ink-secondary'
                  }`}
                >
                  {locale === 'zh' ? '关键词匹配' : 'Keyword'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('vector');
                    runSearch('vector', queryId);
                  }}
                  className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                    mode === 'vector'
                      ? 'bg-accent text-white'
                      : 'text-ink-secondary'
                  }`}
                >
                  {locale === 'zh' ? '向量余弦检索' : 'Vector Cosine'}
                </button>
              </div>
            </SpotlightTarget>
          ) : (
            <span className="rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs font-semibold text-ink">
              {locale === 'zh' ? '检索模式：关键词匹配' : 'Mode: Keyword Search'}
            </span>
          )}

          <SpotlightTarget active={activeMissionId === 'm3-2-keyword'} locale={locale}>
            <button
              type="button"
              onClick={() => runSearch(mode, queryId)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>{locale === 'zh' ? '搜索' : 'Search'}</span>
            </button>
          </SpotlightTarget>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setQueryId('cancel')}
            className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              queryId === 'cancel'
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-border/80 bg-surface text-ink-secondary'
            }`}
          >
            &quot;cancel subscription&quot;
          </button>

          {stage >= 2 && (
            <SpotlightTarget active={activeMissionId === 'm3-2-query'} locale={locale}>
              <button
                type="button"
                onClick={() => {
                  setQueryId('mcp_zh');
                  setMode('vector');
                  runSearch('vector', 'mcp_zh');
                }}
                className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  queryId === 'mcp_zh'
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-border/80 bg-surface text-ink-secondary'
                }`}
              >
                MCP tools (中文): &quot;如何连接日历工具&quot;
              </button>
            </SpotlightTarget>
          )}
        </div>
      </div>

      {/* 2D Semantic Coordinate Map + Results */}
      <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-ink-secondary">
          <span className="inline-flex items-center gap-1.5 font-bold text-ink">
            <Compass className="h-4 w-4 text-accent" />
            <span>{locale === 'zh' ? '2D 语义坐标空间' : '2D Semantic Map'}</span>
          </span>
          <span>cosine(q, doc)</span>
        </div>

        <div className="relative h-44 w-full rounded-xl border border-border/70 bg-surface overflow-hidden">
          {DOC_POINTS.map((doc) => {
            const score = doc.scores[queryId];
            const isMatch = mode === 'vector' && hasSearched && score > 0.85;
            return (
              <div
                key={doc.id}
                style={{ left: `${doc.x}%`, top: `${doc.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              >
                <span
                  className={`h-3.5 w-3.5 rounded-full border-2 ${
                    isMatch
                      ? 'bg-success border-white ring-4 ring-success/25'
                      : 'bg-accent/70 border-surface'
                  }`}
                />
                <span className="mt-1 whitespace-nowrap rounded bg-canvas/90 px-1.5 py-0.5 text-[10px] font-semibold text-ink border border-border/60">
                  {doc.label[locale]}
                  {mode === 'vector' && hasSearched ? ` (${score})` : ''}
                </span>
              </div>
            );
          })}

          {hasSearched && (
            <div
              style={{ left: `${queryDot.x}%`, top: `${queryDot.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
            >
              <span className="h-4 w-4 rounded-full bg-spark border-2 border-white shadow-sm animate-pulse" />
              <span className="mt-1 rounded bg-spark px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                Query
              </span>
            </div>
          )}
        </div>

        {hasSearched && mode === 'keyword' && (
          <p className="rounded-xl border border-spark/40 bg-spark/10 px-3 py-2 text-xs text-spark-ink font-medium">
            {locale === 'zh'
              ? '关键词匹配结果：0 条命中（原文中不含 "cancel subscription" 字样）。'
              : 'Keyword Match: 0 results found (exact string "cancel subscription" not in docs).'}
          </p>
        )}
      </div>
    </div>
  );
}