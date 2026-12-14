'use client';

import React, { useEffect, useState } from 'react';
import { KeyRound, Send, Sparkles, CheckCircle2, XCircle } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

const BROKEN_JSON = `{\n  "item": "litelearn-pro"\n}`;
const VALID_JSON = `{\n  "item": "litelearn-pro",\n  "quantity": 2\n}`;

export function JsonContractSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [attachKey, setAttachKey] = useState(false);
  const [payloadText, setPayloadText] = useState(BROKEN_JSON);
  const [response, setResponse] = useState<{
    status: number;
    label: string;
    body: string;
  } | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setAttachKey(false);
    setPayloadText(BROKEN_JSON);
    setResponse(null);
  }, [resetSignal]);

  useEffect(() => {
    onStateSummaryChange(
      `Unit 2.3: attachServerKey=${attachKey}, lastStatus=${response?.status ?? 'none'}`
    );
  }, [attachKey, response?.status, onStateSummaryChange]);

  const sendOrder = () => {
    if (!attachKey) {
      setResponse({
        status: 401,
        label: '401 Unauthorized',
        body: JSON.stringify(
          { error: 'Missing Authorization Bearer key on server proxy' },
          null,
          2
        ),
      });
      onMissionComplete('m2-3-401');
      onLogChange?.({
        status: '401 Unauthorized',
        tone: 'danger',
        message: {
          en: 'No server API key was attached—endpoint rejected the request at the auth gate (401).',
          zh: '未附加服务端 API 密钥——请求在鉴权门前就被 401 拦下了。',
        },
      });
      return;
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(payloadText) as Record<string, unknown>;
    } catch {
      setResponse({
        status: 422,
        label: '422 Invalid JSON Syntax',
        body: JSON.stringify(
          { error: 'JSON.parse failed—check quotes and commas' },
          null,
          2
        ),
      });
      onMissionComplete('m2-3-422');
      onLogChange?.({
        status: '422 Syntax Error',
        tone: 'amber',
        message: {
          en: 'Auth passed, but JSON syntax could not be parsed (422).',
          zh: '身份鉴权已通过，但提交的 JSON 语法无法解析（422）。',
        },
      });
      return;
    }

    const qty = parsed.quantity;
    if (typeof parsed.item !== 'string' || typeof qty !== 'number' || qty < 1) {
      setResponse({
        status: 422,
        label: '422 Schema Validation Error',
        body: JSON.stringify(
          { error: 'Required: item (string) and quantity (number >= 1)' },
          null,
          2
        ),
      });
      onMissionComplete('m2-3-422');
      onLogChange?.({
        status: '422 Missing Field',
        tone: 'amber',
        message: {
          en: 'Auth passed, but JSON failed schema contract (missing quantity >= 1).',
          zh: '密钥有效，但 JSON 缺少必填的 quantity (>= 1) 字段，触发 422 校验失败。',
        },
      });
      return;
    }

    setResponse({
      status: 201,
      label: '201 Created',
      body: JSON.stringify(
        { ok: true, orderId: 'ord_9481', item: parsed.item, quantity: qty },
        null,
        2
      ),
    });
    onMissionComplete('m2-3-201');
    onLogChange?.({
      status: '201 Created',
      tone: 'emerald',
      message: {
        en: 'Server proxy attached secret key safely and JSON matched schema → 201 Created!',
        zh: '服务端安全附带密钥且 JSON 完全符合契约 → 成功返回 201 Created！',
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        {stage >= 1 && (
          <SpotlightTarget active={activeMissionId === 'm2-3-422'} locale={locale}>
            <label className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs sm:text-sm font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={attachKey}
                onChange={(e) => setAttachKey(e.target.checked)}
                className="h-4 w-4 accent-accent cursor-pointer"
              />
              <KeyRound className="h-4 w-4 text-accent shrink-0" />
              <span>
                {locale === 'zh'
                  ? '通过服务端代理附加 API Key'
                  : 'Attach Server API Key via Backend Proxy'}
              </span>
            </label>
          </SpotlightTarget>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="json-contract-editor" className="text-xs font-semibold text-ink">
              POST /api/orders JSON Body
            </label>
            {stage >= 2 && (
              <SpotlightTarget active={activeMissionId === 'm2-3-201'} locale={locale}>
                <button
                  type="button"
                  onClick={() => setPayloadText(VALID_JSON)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-border/80 bg-surface px-2.5 py-1 text-xs font-semibold text-accent hover:border-accent cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>{locale === 'zh' ? '修复为合法 JSON' : 'Auto-Fix JSON'}</span>
                </button>
              </SpotlightTarget>
            )}
          </div>
          <textarea
            id="json-contract-editor"
            rows={4}
            readOnly={stage < 2}
            value={payloadText}
            onChange={(e) => setPayloadText(e.target.value)}
            className="w-full rounded-xl border border-border/80 bg-surface p-3 font-mono text-ink focus:border-accent focus:outline-none"
          />
        </div>

        <SpotlightTarget active={activeMissionId === 'm2-3-401'} locale={locale}>
          <button
            type="button"
            onClick={sendOrder}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>{locale === 'zh' ? '发送 POST 请求' : 'Send POST /api/orders'}</span>
          </button>
        </SpotlightTarget>
      </div>

      {response && (
        <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-ink-secondary">API Contract Result</span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                response.status === 201
                  ? 'bg-success/15 text-success-ink'
                  : response.status === 422
                  ? 'bg-spark/15 text-spark-ink'
                  : 'bg-danger/15 text-danger-ink'
              }`}
            >
              {response.status === 201 ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              {response.label}
            </span>
          </div>
          <pre className="rounded-xl border border-border/70 bg-surface p-3 text-xs font-mono text-ink overflow-x-auto">
            {response.body}
          </pre>
        </div>
      )}
    </div>
  );
}