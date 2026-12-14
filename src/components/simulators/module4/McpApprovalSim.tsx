'use client';

import React, { useEffect, useState } from 'react';
import { Check, Play, ShieldCheck, ShieldQuestion, X } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

export function McpApprovalSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [selectedTool, setSelectedTool] = useState<'calendar.list' | 'email.send'>('calendar.list');
  const [approvalGate, setApprovalGate] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [resultText, setResultText] = useState<string | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setSelectedTool('calendar.list');
    setApprovalGate(false);
    setPendingApproval(false);
    setResultText(null);
  }, [resetSignal]);

  useEffect(() => {
    if (approvalGate) onMissionComplete('m4-2-gate');
    onStateSummaryChange(
      `Unit 4.2: tool=${selectedTool}, approvalGate=${approvalGate}, pending=${pendingApproval}`
    );
  }, [selectedTool, approvalGate, pendingApproval, onMissionComplete, onStateSummaryChange]);

  const runToolCall = () => {
    if (selectedTool === 'calendar.list') {
      setPendingApproval(false);
      setResultText('200 OK · calendar.list → [10:00 Design Review, 14:00 MCP Sync]');
      onMissionComplete('m4-2-read');
      onLogChange?.({
        status: '200 OK (Read)',
        tone: 'emerald',
        message: {
          en: 'Read-only calendar.list executed safely with zero state mutations.',
          zh: '只读工具 calendar.list 未修改任何数据，安全即时返回。',
        },
      });
      return;
    }

    if (approvalGate) {
      setPendingApproval(true);
      setResultText(null);
      onLogChange?.({
        status: 'Paused · Approval Required',
        tone: 'amber',
        message: {
          en: 'Human Approval Gate paused email.send—inspect recipient & body before approving!',
          zh: '人工审批门已拦截暂停 email.send——请先核对收件人与正文再批准！',
        },
      });
      return;
    }

    setResultText('WARNING: email.send fired immediately to 500 users without confirmation!');
    onLogChange?.({
      status: 'Unguarded Write!',
      tone: 'danger',
      message: {
        en: 'Write tool ran without human approval! Enable the Approval Gate to guard writes.',
        zh: '写入动作未经过人工确认就被直接发出！请开启人工审批门开关。',
      },
    });
  };

  const handleDecision = (approved: boolean) => {
    setPendingApproval(false);
    if (approved) {
      setResultText('200 OK · Approved & Executed email.send to team@litework.dev');
      onMissionComplete('m4-2-approve');
      onLogChange?.({
        status: '200 OK (Approved)',
        tone: 'emerald',
        message: {
          en: 'Human reviewed arguments and approved email.send safely.',
          zh: '人工核对参数无误后点击批准，email.send 安全完成发送。',
        },
      });
    } else {
      setResultText('403 Cancelled by Human Reviewer');
      onLogChange?.({
        status: 'Rejected by Human',
        tone: 'indigo',
        message: {
          en: 'Human rejected the tool call—no external email was sent.',
          zh: '人类审核员已拒绝此次调用——未对外发送任何邮件。',
        },
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSelectedTool('calendar.list')}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-mono font-semibold cursor-pointer ${
              selectedTool === 'calendar.list'
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-border/80 bg-surface text-ink-secondary'
            }`}
          >
            calendar.list (Read)
          </button>

          {stage >= 2 && (
            <button
              type="button"
              onClick={() => setSelectedTool('email.send')}
              className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-mono font-semibold cursor-pointer ${
                selectedTool === 'email.send'
                  ? 'border-spark bg-spark/15 text-spark-ink'
                  : 'border-border/80 bg-surface text-ink-secondary'
              }`}
            >
              email.send (Write)
            </button>
          )}
        </div>

        {stage >= 1 && (
          <SpotlightTarget active={activeMissionId === 'm4-2-gate'} locale={locale}>
            <label className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-border/80 bg-surface px-3 py-2 text-xs sm:text-sm font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={approvalGate}
                onChange={(e) => setApprovalGate(e.target.checked)}
                className="h-4 w-4 accent-success cursor-pointer"
              />
              <ShieldCheck className="h-4 w-4 text-success-ink shrink-0" />
              <span>
                {locale === 'zh'
                  ? '高危写入操作需人工审批确认'
                  : 'Require Human Approval for write tools'}
              </span>
            </label>
          </SpotlightTarget>
        )}

        <SpotlightTarget active={activeMissionId === 'm4-2-read'} locale={locale}>
          <button
            type="button"
            onClick={runToolCall}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <Play className="h-4 w-4" />
            <span>{locale === 'zh' ? '发起 tools/call' : 'Run tools/call'}</span>
          </button>
        </SpotlightTarget>
      </div>

      <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-3">
        {pendingApproval && (
          <SpotlightTarget
            active={activeMissionId === 'm4-2-approve'}
            locale={locale}
            className="rounded-xl border border-spark/55 bg-spark/10 p-4 space-y-3"
          >
            <p className="text-xs font-bold text-spark-ink flex items-center gap-1.5">
              <ShieldQuestion className="h-4 w-4" />
              <span>
                {locale === 'zh'
                  ? '等待人工审批：email.send'
                  : 'Pending Human Approval: email.send'}
              </span>
            </p>
            <pre className="rounded-lg bg-surface p-2.5 text-[11px] font-mono text-ink border border-border/70">
{`{ "to": "team@litework.dev", "subject": "Q4 Launch Summary" }`}
            </pre>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleDecision(true)}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-success px-3 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>{locale === 'zh' ? '批准执行' : 'Approve & Execute'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDecision(false)}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
                <span>{locale === 'zh' ? '拒绝' : 'Reject'}</span>
              </button>
            </div>
          </SpotlightTarget>
        )}

        {resultText && (
          <p className="rounded-xl border border-border/70 bg-surface p-3 text-xs font-mono text-ink">
            {resultText}
          </p>
        )}
      </div>
    </div>
  );
}