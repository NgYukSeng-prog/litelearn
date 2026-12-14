'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Rocket, ShieldCheck, XCircle } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';
import {
  DEFAULT_BROKEN_CAPSTONE,
  RECOMMENDED_CAPSTONE,
  runCapstoneProductionAudit,
  type CapstoneArchitectureConfig,
  type CapstoneAuditReport,
} from '@/lib/capstoneAudit';

export const CERTIFICATE_STORAGE_KEY = 'litelearn_certificate_code';

export function CapstoneComposerSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [config, setConfig] = useState<CapstoneArchitectureConfig>(
    DEFAULT_BROKEN_CAPSTONE
  );
  const [report, setReport] = useState<CapstoneAuditReport | null>(null);
  const [certCode, setCertCode] = useState<string | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setConfig(DEFAULT_BROKEN_CAPSTONE);
    setReport(null);
    setCertCode(null);
  }, [resetSignal]);

  const allSlotsSecure =
    config.frontend === RECOMMENDED_CAPSTONE.frontend &&
    config.auth === RECOMMENDED_CAPSTONE.auth &&
    config.serverApi === RECOMMENDED_CAPSTONE.serverApi &&
    config.knowledge === RECOMMENDED_CAPSTONE.knowledge &&
    config.tools === RECOMMENDED_CAPSTONE.tools &&
    config.gateway === RECOMMENDED_CAPSTONE.gateway;

  useEffect(() => {
    if (allSlotsSecure) {
      onMissionComplete('m6-3-wire');
    }
    onStateSummaryChange(
      `Unit 6.3: allSlotsSecure=${allSlotsSecure}, auditPassed=${report?.passedCount ?? 0}/5, cert=${certCode ?? 'none'}`
    );
  }, [allSlotsSecure, report?.passedCount, certCode, onMissionComplete, onStateSummaryChange]);

  const handleAudit = () => {
    const nextReport = runCapstoneProductionAudit(config);
    setReport(nextReport);
    if (nextReport.allPassed) {
      onMissionComplete('m6-3-audit');
      onLogChange?.({
        status: '5 / 5 Audit Passed!',
        tone: 'emerald',
        message: {
          en: 'All 5 Production Audit checks passed! You are cleared to Launch & Issue Certificate.',
          zh: '5 项生产级审计全部通过！现在可以点击“正式发布并领取证书”！',
        },
      });
    } else {
      onLogChange?.({
        status: `${nextReport.passedCount} / 5 Passed`,
        tone: 'danger',
        message: {
          en: `Audit found ${5 - nextReport.passedCount} architecture risks. Fix the red slots above and re-audit.`,
          zh: `审计发现 ${5 - nextReport.passedCount} 项隐患，请把上方槽位改选为安全方案后重新审计。`,
        },
      });
    }
  };

  const handleLaunch = () => {
    const nextReport = runCapstoneProductionAudit(config);
    setReport(nextReport);
    if (!nextReport.allPassed) return;

    let code = 'LL-2026-CAPSTONE';
    try {
      const existing = window.localStorage.getItem(CERTIFICATE_STORAGE_KEY);
      if (existing) {
        code = existing;
      } else {
        const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
        code = `LL-${rand}`;
        window.localStorage.setItem(CERTIFICATE_STORAGE_KEY, code);
      }
    } catch {
      // ignore storage errors
    }

    setCertCode(code);
    onMissionComplete('m6-3-launch');
    onLogChange?.({
      status: `Launched · ${code}`,
      tone: 'emerald',
      message: {
        en: `Production stack launched! Verification code ${code} issued.`,
        zh: `全栈架构上线成功！已生成专属认证核验编码 ${code}。`,
      },
    });
  };

  const slotRows: Array<{
    key: keyof CapstoneArchitectureConfig;
    label: { en: string; zh: string };
    options: Array<{ value: string; label: { en: string; zh: string } }>;
  }> = [
    {
      key: 'frontend',
      label: { en: '1. Frontend Client', zh: '1. 前端浏览器层' },
      options: [
        { value: 'exposed_next_public_key', label: { en: 'Put Gemini key in NEXT_PUBLIC_', zh: '把 Gemini 密钥放入 NEXT_PUBLIC_' } },
        { value: 'public_ui_only', label: { en: 'Public UI Only (Zero Secrets)', zh: '纯前端展示层（零敏感密钥）' } },
      ],
    },
    {
      key: 'auth',
      label: { en: '2. Auth & Data Isolation', zh: '2. 鉴权与数据隔离' },
      options: [
        { value: 'none', label: { en: 'Open Guest DB (No RLS)', zh: '无鉴权直接读写库（无 RLS）' } },
        { value: 'auth_jwt_rls', label: { en: 'Auth.js JWT + PostgreSQL RLS', zh: 'Auth.js JWT + PostgreSQL RLS' } },
      ],
    },
    {
      key: 'serverApi',
      label: { en: '3. Server API & Quotas', zh: '3. 服务端接口与配额' },
      options: [
        { value: 'unbounded_client_fetch', label: { en: 'Direct Unbounded Fetch', zh: '无限次直连调用' } },
        { value: 'atomic_quota_proxy', label: { en: 'Server Proxy + Atomic Daily Quota', zh: '服务端代理 + 原子级每日配额' } },
      ],
    },
    {
      key: 'knowledge',
      label: { en: '4. Knowledge Layer', zh: '4. 知识检索层' },
      options: [
        { value: 'none', label: { en: 'No Docs (Model Guesses)', zh: '无知识库（纯靠模型盲猜）' } },
        { value: 'chunked_rag_vectors', label: { en: 'Chunked RAG + Vector Search', zh: '切片 RAG + 向量检索' } },
      ],
    },
    {
      key: 'tools',
      label: { en: '5. Agent & MCP Tools', zh: '5. 智能体与 MCP 工具' },
      options: [
        { value: 'unguarded_loop', label: { en: 'Unlimited Loop, No Approvals', zh: '无限步数循环 + 无审批门' } },
        { value: 'mcp_approval_max_steps', label: { en: 'MCP Approval Gate + maxSteps', zh: 'MCP 人工审批门 + maxSteps 熔断' } },
      ],
    },
    {
      key: 'gateway',
      label: { en: '6. Model Gateway', zh: '6. 模型网关路由' },
      options: [
        { value: 'single_frontier_no_cap', label: { en: 'Single Expensive Model Only', zh: '全部请求硬编码最贵模型' } },
        { value: 'smart_router_fallback', label: { en: 'Smart Lite/Reasoning Router + Fallback', zh: '智能路由分流 + 备用切换' } },
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <SpotlightTarget
        active={activeMissionId === 'm6-3-wire'}
        locale={locale}
        className="rounded-2xl bg-subtle/55 p-4 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {slotRows.map((slot) => (
            <div key={slot.key} className="space-y-1">
              <label
                htmlFor={`capstone-${slot.key}`}
                className="block text-[11px] font-mono font-bold text-ink"
              >
                {slot.label[locale]}
              </label>
              <select
                id={`capstone-${slot.key}`}
                value={config[slot.key]}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    [slot.key]: e.target.value,
                  }))
                }
                className="min-h-[44px] w-full rounded-xl border border-border/80 bg-surface px-2.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
              >
                {slot.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label[locale]}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {stage >= 1 && (
            <SpotlightTarget active={activeMissionId === 'm6-3-audit'} locale={locale} className="flex-1 min-w-[180px]">
              <button
                type="button"
                onClick={handleAudit}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{locale === 'zh' ? '运行 5 项生产级审计' : 'Run 5-Point Production Audit'}</span>
              </button>
            </SpotlightTarget>
          )}

          {stage >= 2 && (
            <SpotlightTarget active={activeMissionId === 'm6-3-launch'} locale={locale} className="flex-1 min-w-[180px]">
              <button
                type="button"
                disabled={!report?.allPassed}
                onClick={handleLaunch}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-success px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-95 disabled:opacity-40 cursor-pointer disabled:cursor-default"
              >
                <Rocket className="h-4 w-4" />
                <span>{locale === 'zh' ? '正式发布并领取证书' : 'Launch & Issue Certificate'}</span>
              </button>
            </SpotlightTarget>
          )}
        </div>
      </SpotlightTarget>

      {report && stage >= 1 && (
        <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-2">
          <p className="text-xs font-mono font-bold text-ink">
            Production Audit: {report.passedCount} / {report.totalCount}
          </p>
          <div className="space-y-1.5">
            {report.checks.map((chk) => (
              <div
                key={chk.id}
                className={`rounded-xl border px-3 py-2 text-xs flex items-start gap-2 ${
                  chk.passed
                    ? 'border-success/35 bg-success/10 text-success-ink'
                    : 'border-danger/35 bg-danger/10 text-danger-ink'
                }`}
              >
                {chk.passed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="font-semibold">{chk.label[locale]}</p>
                  {!chk.passed && <p className="text-ink-secondary mt-0.5">{chk.remediation[locale]}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {certCode && (
        <div className="rounded-2xl border border-spark/45 bg-spark/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Award className="h-5 w-5 text-spark-ink shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink">
                {locale === 'zh' ? '毕业认证证书已签发' : 'Capstone Certificate Issued'}
              </p>
              <p className="font-mono text-xs text-spark-ink">{certCode}</p>
            </div>
          </div>
          <Link
            href={`/certificate?code=${encodeURIComponent(certCode)}`}
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            {locale === 'zh' ? '查看并打印证书 →' : 'View Certificate →'}
          </Link>
        </div>
      )}
    </div>
  );
}