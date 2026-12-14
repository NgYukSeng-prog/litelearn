'use client';

import React, { useEffect, useState } from 'react';
import { Database, Key, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

const ALL_ORDERS = [
  { id: 'ord_1', owner: 'alice', total: '$49' },
  { id: 'ord_2', owner: 'bob', total: '$120' },
  { id: 'ord_3', owner: 'alice', total: '$12' },
];

export function JwtRlsSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [decoded, setDecoded] = useState(false);
  const [subClaim, setSubClaim] = useState<'alice' | 'bob'>('alice');
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [rlsEnabled, setRlsEnabled] = useState(false);
  const [queryRows, setQueryRows] = useState<typeof ALL_ORDERS | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setDecoded(false);
    setSubClaim('alice');
    setVerifyMsg(null);
    setRlsEnabled(false);
    setQueryRows(null);
  }, [resetSignal]);

  useEffect(() => {
    onStateSummaryChange(
      `Unit 5.1: decoded=${decoded}, sub=${subClaim}, rls=${rlsEnabled}`
    );
  }, [decoded, subClaim, rlsEnabled, onStateSummaryChange]);

  const decodeJwt = () => {
    setDecoded(true);
    onMissionComplete('m5-1-decode');
    onLogChange?.({
      status: 'JWT Decoded',
      tone: 'indigo',
      message: {
        en: 'Payload is readable Base64: { "sub": "alice", "plan": "pro" }.',
        zh: 'JWT 载荷只是明文 Base64 编码：{ "sub": "alice", "plan": "pro" }。',
      },
    });
  };

  const verifyOnServer = () => {
    if (subClaim === 'bob') {
      setVerifyMsg('401 Invalid JWT Signature — tampered payload does not match HMAC!');
      onMissionComplete('m5-1-tamper');
      onLogChange?.({
        status: '401 Invalid Signature',
        tone: 'emerald',
        message: {
          en: 'Server signature verification caught the tampered "bob" claim and returned 401!',
          zh: '服务端验签成功识破篡改后的 "bob" 载荷，立即返回 401 拒绝！',
        },
      });
    } else {
      setVerifyMsg('200 OK · Signature Valid (sub: alice)');
      onLogChange?.({
        status: '200 OK · Valid JWT',
        tone: 'emerald',
        message: {
          en: 'Signature matched AUTH_SECRET cleanly for sub: alice.',
          zh: '服务端使用 AUTH_SECRET 验签通过，确认身份为 alice。',
        },
      });
    }
  };

  const runDbQuery = () => {
    const rows = rlsEnabled
      ? ALL_ORDERS.filter((r) => r.owner === 'alice')
      : ALL_ORDERS;
    setQueryRows(rows);
    if (rlsEnabled) {
      onMissionComplete('m5-1-rls');
      onLogChange?.({
        status: 'RLS Active (2 rows)',
        tone: 'emerald',
        message: {
          en: 'Row-Level Security hid Bob’s rows automatically—Alice only sees her own 2 orders.',
          zh: 'RLS 行级隔离自动隐藏了 Bob 的订单——Alice 只能看到自己的 2 条记录。',
        },
      });
    } else {
      onLogChange?.({
        status: 'LEAK: 3 rows!',
        tone: 'danger',
        message: {
          en: 'Without RLS, Alice saw Bob’s private order! Enable RLS to isolate rows.',
          zh: '未开启 RLS 导致 Alice 看到了 Bob 的私密订单！请开启 RLS 隔离。',
        },
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        <div className="rounded-xl border border-border/70 bg-surface p-3 font-mono text-[11px] break-all">
          <span className="text-accent">eyJhbGciOiJIUzI1NiJ9</span>.
          <span className="text-spark-ink">
            {subClaim === 'alice' ? 'eyJzdWIiOiJhbGljZSJ9' : 'eyJzdWIiOiJib2IifQ'}
          </span>
          .<span className="text-success-ink">SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <SpotlightTarget active={activeMissionId === 'm5-1-decode'} locale={locale}>
            <button
              type="button"
              onClick={decodeJwt}
              className="min-h-[44px] rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover cursor-pointer"
            >
              {locale === 'zh' ? '解码 JWT 载荷' : 'Decode JWT Payload'}
            </button>
          </SpotlightTarget>

          {stage >= 1 && (
            <SpotlightTarget active={activeMissionId === 'm5-1-tamper'} locale={locale} className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSubClaim((s) => (s === 'alice' ? 'bob' : 'alice'))}
                className="min-h-[44px] rounded-xl border border-spark/50 bg-spark/10 px-3 py-2 text-xs font-semibold text-spark-ink cursor-pointer"
              >
                {subClaim === 'alice'
                  ? locale === 'zh'
                    ? '篡改 sub → bob'
                    : 'Tamper sub → bob'
                  : 'Reset sub → alice'}
              </button>
              <button
                type="button"
                onClick={verifyOnServer}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-accent cursor-pointer"
              >
                <Key className="h-3.5 w-3.5 text-accent" />
                <span>{locale === 'zh' ? '服务端验签' : 'Verify on Server'}</span>
              </button>
            </SpotlightTarget>
          )}
        </div>

        {stage >= 2 && (
          <SpotlightTarget active={activeMissionId === 'm5-1-rls'} locale={locale} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-surface p-3">
            <label className="flex min-h-[40px] items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={rlsEnabled}
                onChange={(e) => setRlsEnabled(e.target.checked)}
                className="h-4 w-4 accent-success cursor-pointer"
              />
              <span>Row-Level Security (RLS)</span>
            </label>
            <button
              type="button"
              onClick={runDbQuery}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Database className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '以 Alice 身份查询订单' : 'Query Orders as Alice'}</span>
            </button>
          </SpotlightTarget>
        )}
      </div>

      <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-2.5 text-xs font-mono">
        {decoded && (
          <pre className="rounded-xl border border-border/70 bg-surface p-3 text-ink">
            {JSON.stringify({ sub: subClaim, plan: 'pro' }, null, 2)}
          </pre>
        )}

        {verifyMsg && (
          <p
            className={`rounded-xl border p-3 flex items-center gap-2 font-semibold ${
              subClaim === 'bob'
                ? 'border-danger/35 bg-danger/10 text-danger-ink'
                : 'border-success/35 bg-success/10 text-success-ink'
            }`}
          >
            {subClaim === 'bob' ? <ShieldAlert className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
            <span>{verifyMsg}</span>
          </p>
        )}

        {queryRows && stage >= 2 && (
          <div className="rounded-xl border border-border/70 bg-surface p-3 space-y-1">
            <p className="font-bold text-ink">
              SELECT * FROM orders ({queryRows.length} rows returned)
            </p>
            {queryRows.map((r) => (
              <p key={r.id} className={r.owner === 'bob' ? 'text-danger-ink font-bold' : 'text-ink-secondary'}>
                {r.id} · owner={r.owner} · {r.total}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}