'use client';

import React, { useEffect, useState } from 'react';
import { KeyRound, ScanSearch, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

export function SecretAuditSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [envServerOnly, setEnvServerOnly] = useState(false);
  const [proxyRouteUsed, setProxyRouteUsed] = useState(false);
  const [scanResult, setScanResult] = useState<'idle' | 'issues' | 'clean'>('idle');

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setEnvServerOnly(false);
    setProxyRouteUsed(false);
    setScanResult('idle');
  }, [resetSignal]);

  useEffect(() => {
    onStateSummaryChange(
      `Unit 5.3: envServerOnly=${envServerOnly}, proxyRoute=${proxyRouteUsed}, scan=${scanResult}`
    );
  }, [envServerOnly, proxyRouteUsed, scanResult, onStateSummaryChange]);

  const runScan = () => {
    if (envServerOnly && proxyRouteUsed) {
      setScanResult('clean');
      onMissionComplete('m5-3-fix-route');
      onLogChange?.({
        status: '100% Clean Audit',
        tone: 'emerald',
        message: {
          en: 'Zero NEXT_PUBLIC_ secrets in browser bundle and AI calls go through /api/tutor!',
          zh: '前端打包产物零密钥泄露，且所有 AI 请求均安全经由 /api/tutor 代理！',
        },
      });
      return;
    }

    setScanResult('issues');
    onMissionComplete('m5-3-scan');
    onLogChange?.({
      status: 'CRITICAL LEAK',
      tone: 'danger',
      message: {
        en: 'Detected exposed NEXT_PUBLIC_GEMINI_API_KEY in client bundle!',
        zh: '扫描发现致命隐患：NEXT_PUBLIC_GEMINI_API_KEY 暴露在前端 JS 包中！',
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        <div className="rounded-xl border border-border/80 bg-surface p-3 font-mono text-[11px] space-y-1">
          <p className={envServerOnly ? 'text-success-ink' : 'text-danger-ink font-bold'}>
            {envServerOnly ? 'GEMINI_API_KEY=AIzaSy*** (server-only)' : 'NEXT_PUBLIC_GEMINI_API_KEY=AIzaSy*** (EXPOSED!)'}
          </p>
          <p className={proxyRouteUsed ? 'text-success-ink' : 'text-spark-ink'}>
            {proxyRouteUsed
              ? "fetch('/api/tutor', { method: 'POST' })"
              : "fetch('https://generativelanguage.googleapis.com?key=' + process.env.NEXT_PUBLIC_GEMINI_API_KEY)"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <SpotlightTarget active={activeMissionId === 'm5-3-scan'} locale={locale}>
            <button
              type="button"
              onClick={runScan}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover cursor-pointer"
            >
              <ScanSearch className="h-4 w-4" />
              <span>{locale === 'zh' ? '运行安全扫描' : 'Run Security Scan'}</span>
            </button>
          </SpotlightTarget>

          {stage >= 1 && (
            <SpotlightTarget active={activeMissionId === 'm5-3-fix-env'} locale={locale}>
              <button
                type="button"
                onClick={() => {
                  setEnvServerOnly(true);
                  onMissionComplete('m5-3-fix-env');
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-accent cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5 text-accent" />
                <span>{locale === 'zh' ? '移至仅服务端环境变量' : 'Move Key to Server-Only Env'}</span>
              </button>
            </SpotlightTarget>
          )}

          {stage >= 2 && (
            <SpotlightTarget active={activeMissionId === 'm5-3-fix-route'} locale={locale}>
              <button
                type="button"
                onClick={() => setProxyRouteUsed(true)}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-accent cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-success-ink" />
                <span>{locale === 'zh' ? '改走 /api/tutor 服务端代理' : 'Route via /api/tutor'}</span>
              </button>
            </SpotlightTarget>
          )}
        </div>
      </div>

      {scanResult !== 'idle' && (
        <div
          className={`rounded-2xl border p-4 flex items-start gap-2.5 text-xs sm:text-sm ${
            scanResult === 'clean'
              ? 'border-success/40 bg-success/10 text-success-ink'
              : 'border-danger/40 bg-danger/10 text-danger-ink'
          }`}
        >
          {scanResult === 'clean' ? (
            <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
          )}
          <span className="font-semibold">
            {scanResult === 'clean'
              ? locale === 'zh'
                ? '100% 安全通过：浏览器前端零泄露，密钥仅留存在服务端环境变量！'
                : '100% Clean Audit: zero secrets in browser bundle, calls secured behind /api/tutor!'
              : locale === 'zh'
              ? '发现高危漏洞：请去掉 NEXT_PUBLIC_ 前缀并让浏览器改走 /api/tutor 后重新扫描。'
              : 'Vulnerability Found: remove NEXT_PUBLIC_ and route via /api/tutor, then re-scan.'}
          </span>
        </div>
      )}
    </div>
  );
}