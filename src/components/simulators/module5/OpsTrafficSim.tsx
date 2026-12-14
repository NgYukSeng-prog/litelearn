'use client';

import React, { useEffect, useState } from 'react';
import { Flame, Gauge, ShieldAlert, ShieldCheck, Zap } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

export function OpsTrafficSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [burstResult, setBurstResult] = useState<string | null>(null);
  const [cacheOn, setCacheOn] = useState(false);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [webhookStatus, setWebhookStatus] = useState<string | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setBurstResult(null);
    setCacheOn(false);
    setLatencyMs(null);
    setWebhookStatus(null);
  }, [resetSignal]);

  useEffect(() => {
    onStateSummaryChange(
      `Unit 5.2: cacheOn=${cacheOn}, latencyMs=${latencyMs ?? 'none'}, webhook=${webhookStatus ?? 'none'}`
    );
  }, [cacheOn, latencyMs, webhookStatus, onStateSummaryChange]);

  const sendBurst = () => {
    setBurstResult('5 × 200 OK · 5 × 429 Too Many Requests (Blocked by Rate Limit)');
    onMissionComplete('m5-2-429');
    onLogChange?.({
      status: '429 Rate Limited',
      tone: 'amber',
      message: {
        en: 'First 5 requests passed; requests 6–10 were throttled with 429 Too Many Requests.',
        zh: '前 5 次请求正常通过，第 6–10 次突发流量被 429 限流器稳稳拦住。',
      },
    });
  };

  const fetchCurriculum = () => {
    const ms = cacheOn ? 12 : 420;
    setLatencyMs(ms);
    if (cacheOn) {
      onMissionComplete('m5-2-cache');
      onLogChange?.({
        status: '12ms CACHE HIT',
        tone: 'emerald',
        message: {
          en: 'Edge Cache served the response in 12ms—zero database round-trip needed!',
          zh: '边缘缓存直接命中，仅用 12ms 返回结果——省下一次完整数据库查询！',
        },
      });
    } else {
      onLogChange?.({
        status: '420ms CACHE MISS',
        tone: 'indigo',
        message: {
          en: 'Cache OFF: full DB query took 420ms. Enable Edge Cache and fetch again!',
          zh: '未开启缓存：直连数据库耗时 420ms。开启缓存再试一次！',
        },
      });
    }
  };

  const sendWebhook = (valid: boolean) => {
    if (valid) {
      setWebhookStatus('200 OK · HMAC-SHA256 Verified → User upgraded to Lifetime');
      onMissionComplete('m5-2-hmac');
      onLogChange?.({
        status: '200 OK · Verified',
        tone: 'emerald',
        message: {
          en: 'Timing-safe HMAC signature matched STRIPE_WEBHOOK_SECRET cleanly.',
          zh: '时间恒定 HMAC 验签匹配成功，安全为该订单用户升级终身权限。',
        },
      });
    } else {
      setWebhookStatus('400 Invalid Signature — Forged Webhook Rejected');
      onLogChange?.({
        status: '400 Forgery Blocked',
        tone: 'danger',
        message: {
          en: 'Rejected fake payment webhook because its HMAC signature did not match.',
          zh: '拦截到伪造的付款 Webhook 通知，HMAC 签名不匹配直接拒绝。',
        },
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        <SpotlightTarget active={activeMissionId === 'm5-2-429'} locale={locale}>
          <button
            type="button"
            onClick={sendBurst}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <Flame className="h-4 w-4" />
            <span>{locale === 'zh' ? '发送 10 次突发请求' : 'Send Burst (10 reqs)'}</span>
          </button>
        </SpotlightTarget>

        {stage >= 1 && (
          <SpotlightTarget
            active={activeMissionId === 'm5-2-cache'}
            locale={locale}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-surface p-3"
          >
            <label className="flex min-h-[40px] items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={cacheOn}
                onChange={(e) => setCacheOn(e.target.checked)}
                className="h-4 w-4 accent-success cursor-pointer"
              />
              <Zap className="h-4 w-4 text-spark-ink" />
              <span>{locale === 'zh' ? '开启边缘缓存' : 'Enable Edge Cache'}</span>
            </label>
            <button
              type="button"
              onClick={fetchCurriculum}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-border bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent cursor-pointer"
            >
              <Gauge className="h-3.5 w-3.5 text-accent" />
              <span>{locale === 'zh' ? '读取课程数据' : 'Fetch Curriculum'}</span>
            </button>
          </SpotlightTarget>
        )}

        {stage >= 2 && (
          <SpotlightTarget active={activeMissionId === 'm5-2-hmac'} locale={locale} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => sendWebhook(false)}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger-ink cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '发送伪造 Webhook' : 'Send Forged Webhook'}</span>
            </button>
            <button
              type="button"
              onClick={() => sendWebhook(true)}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-success/40 bg-success/15 px-3 py-2 text-xs font-semibold text-success-ink cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '发送合法 HMAC 签名 Webhook' : 'Send Valid HMAC Webhook'}</span>
            </button>
          </SpotlightTarget>
        )}
      </div>

      <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-2 text-xs font-mono">
        {burstResult && <p className="rounded-lg bg-surface p-2.5 border border-border/70 text-ink">{burstResult}</p>}
        {latencyMs !== null && stage >= 1 && (
          <p className={`rounded-lg p-2.5 border ${latencyMs < 50 ? 'border-success/35 bg-success/10 text-success-ink' : 'border-border/70 bg-surface text-ink'}`}>
            GET /api/curriculum → {latencyMs}ms ({latencyMs < 50 ? 'CACHE HIT' : 'DB QUERY'})
          </p>
        )}
        {webhookStatus && stage >= 2 && (
          <p className="rounded-lg bg-surface p-2.5 border border-border/70 text-ink">{webhookStatus}</p>
        )}
      </div>
    </div>
  );
}