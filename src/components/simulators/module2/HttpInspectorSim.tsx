'use client';

import React, { useEffect, useState } from 'react';
import { Globe, Send, Server, AlertTriangle } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

export function HttpInspectorSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [method, setMethod] = useState<'GET' | 'POST'>('GET');
  const [path, setPath] = useState<'/api/lessons' | '/api/unknown'>('/api/lessons');
  const [dbCrash, setDbCrash] = useState(false);
  const [response, setResponse] = useState<{
    status: number;
    label: string;
    body: string;
  } | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setMethod('GET');
    setPath('/api/lessons');
    setDbCrash(false);
    setResponse(null);
  }, [resetSignal]);

  useEffect(() => {
    onStateSummaryChange(
      `Unit 2.1: method=${method}, path=${path}, dbCrash=${dbCrash}, lastStatus=${response?.status ?? 'none'}`
    );
  }, [method, path, dbCrash, response?.status, onStateSummaryChange]);

  const sendRequest = () => {
    if (dbCrash) {
      setResponse({
        status: 500,
        label: '500 Internal Server Error',
        body: JSON.stringify(
          { error: 'Database connection timed out', retryable: true },
          null,
          2
        ),
      });
      onMissionComplete('m2-1-500');
      onLogChange?.({
        status: '500 Server Error',
        tone: 'danger',
        message: {
          en: 'The request reached the server, but the simulated database crashed—returning 500.',
          zh: '请求已到达后端服务器，但模拟数据库发生故障，服务器返回 500 内部错误。',
        },
      });
      return;
    }

    if (path === '/api/unknown') {
      setResponse({
        status: 404,
        label: '404 Not Found',
        body: JSON.stringify(
          { error: 'No route matches /api/unknown' },
          null,
          2
        ),
      });
      onMissionComplete('m2-1-404');
      onLogChange?.({
        status: '404 Not Found',
        tone: 'amber',
        message: {
          en: 'Server is healthy, but /api/unknown does not exist—so it answered 404.',
          zh: '服务器本身正常运行，但 /api/unknown 路径不存在，因此返回 404 未找到。',
        },
      });
      return;
    }

    setResponse({
      status: 200,
      label: '200 OK',
      body: JSON.stringify(
        {
          ok: true,
          method,
          units: ['1.1 Tokenizer', '2.1 HTTP', '4.1 MCP'],
        },
        null,
        2
      ),
    });
    onMissionComplete('m2-1-200');
    onLogChange?.({
      status: '200 OK',
      tone: 'emerald',
      message: {
        en: `${method} /api/lessons succeeded and returned JSON with 200 OK.`,
        zh: `${method} /api/lessons 请求成功处理，服务器返回 200 OK 与 JSON 数据。`,
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-border/80 bg-surface p-1">
            {(['GET', 'POST'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`min-h-[38px] rounded-lg px-3 py-1 font-mono text-xs font-bold cursor-pointer ${
                  method === m
                    ? 'bg-accent text-white shadow-xs'
                    : 'text-ink-secondary'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {stage >= 1 ? (
            <SpotlightTarget
              active={activeMissionId === 'm2-1-404'}
              locale={locale}
              badge={{ en: 'Pick /api/unknown', zh: '选 /api/unknown' }}
              className="flex-1 min-w-[160px]"
            >
              <select
                value={path}
                onChange={(e) => setPath(e.target.value as '/api/lessons' | '/api/unknown')}
                aria-label="API Endpoint Path"
                className="min-h-[44px] w-full rounded-xl border border-border/80 bg-surface px-3 py-2 font-mono text-xs sm:text-sm text-ink focus:border-accent focus:outline-none"
              >
                <option value="/api/lessons">/api/lessons</option>
                <option value="/api/unknown">/api/unknown</option>
              </select>
            </SpotlightTarget>
          ) : (
            <div className="min-h-[44px] flex-1 min-w-[160px] rounded-xl border border-border/80 bg-surface px-3 py-2 font-mono text-xs sm:text-sm text-ink flex items-center">
              /api/lessons
            </div>
          )}
        </div>

        {stage >= 2 && (
          <SpotlightTarget active={activeMissionId === 'm2-1-500'} locale={locale}>
            <label className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs sm:text-sm font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={dbCrash}
                onChange={(e) => setDbCrash(e.target.checked)}
                className="h-4 w-4 accent-danger cursor-pointer"
              />
              <AlertTriangle className="h-4 w-4 text-danger-ink shrink-0" />
              <span>
                {locale === 'zh' ? '模拟数据库崩溃 (触发 500)' : 'Simulate DB Crash (triggers 500)'}
              </span>
            </label>
          </SpotlightTarget>
        )}

        <SpotlightTarget active={activeMissionId === 'm2-1-200'} locale={locale}>
          <button
            type="button"
            onClick={sendRequest}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>{locale === 'zh' ? '发送请求' : 'Send Request'}</span>
          </button>
        </SpotlightTarget>
      </div>

      <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-border/70 bg-surface p-3 flex items-center gap-2.5">
            <Globe className="h-5 w-5 text-accent shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-ink">{locale === 'zh' ? '浏览器客户端' : 'Browser Client'}</p>
              <p className="font-mono text-[11px] text-ink-secondary truncate">
                {method} {path}
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-border/70 bg-surface p-3 flex items-center gap-2.5">
            <Server className="h-5 w-5 text-success-ink shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-ink">{locale === 'zh' ? '后端服务器' : 'Backend Server'}</p>
              <p className="font-mono text-[11px] text-ink-secondary truncate">
                {dbCrash ? 'DB: OFFLINE' : 'DB: ONLINE'}
              </p>
            </div>
          </div>
        </div>

        {response && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-ink-secondary">HTTP Response</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-bold ${
                  response.status === 200
                    ? 'bg-success/15 text-success-ink'
                    : response.status === 404
                    ? 'bg-spark/15 text-spark-ink'
                    : 'bg-danger/15 text-danger-ink'
                }`}
              >
                {response.label}
              </span>
            </div>
            <pre className="rounded-xl border border-border/70 bg-surface p-3 text-xs font-mono text-ink overflow-x-auto">
              {response.body}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}