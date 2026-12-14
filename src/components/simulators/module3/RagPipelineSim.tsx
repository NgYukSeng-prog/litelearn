'use client';

import React, { useEffect, useState } from 'react';
import { BookCheck, MessageSquare, ShieldAlert, Sparkles } from 'lucide-react';
import type { SimulatorProps } from '@/curriculum/types';
import { SpotlightTarget } from '@/components/simulators/SpotlightTarget';

const POLICY_CHUNKS = [
  {
    id: 1,
    tag: 'Chunk #1',
    text: {
      en: 'Account signup uses Google OAuth or salted email passwords.',
      zh: '账号注册支持 Google 登录或加盐哈希密码。',
    },
  },
  {
    id: 2,
    tag: 'Chunk #2',
    text: {
      en: 'Refund Policy: Full refund available within 14 days via group.litework@gmail.com.',
      zh: '退款政策：购买后 14 天内可联系 group.litework@gmail.com 申请全额退款。',
    },
  },
  {
    id: 3,
    tag: 'Chunk #3',
    text: {
      en: 'Lifetime plans include all 18 labs and Capstone Certificate.',
      zh: '终身版包含全部 18 个实验室与毕业证书。',
    },
  },
];

export function RagPipelineSim({
  locale,
  activeMissionId,
  activeStepIndex = 0,
  showAllControls = false,
  onMissionComplete,
  onStateSummaryChange,
  onLogChange,
  resetSignal = 0,
}: SimulatorProps) {
  const [ragEnabled, setRagEnabled] = useState(false);
  const [topK, setTopK] = useState(1);
  const [answer, setAnswer] = useState<{
    grounded: boolean;
    text: string;
  } | null>(null);

  const stage = showAllControls ? 99 : activeStepIndex;

  useEffect(() => {
    setRagEnabled(false);
    setTopK(1);
    setAnswer(null);
  }, [resetSignal]);

  useEffect(() => {
    if (ragEnabled && topK >= 3) {
      onMissionComplete('m3-3-tune');
    }
    onStateSummaryChange(
      `Unit 3.3: ragEnabled=${ragEnabled}, topK=${topK}, grounded=${answer?.grounded ?? 'none'}`
    );
  }, [ragEnabled, topK, answer?.grounded, onMissionComplete, onStateSummaryChange]);

  const askAssistant = () => {
    if (!ragEnabled) {
      setAnswer({
        grounded: false,
        text:
          locale === 'zh'
            ? '【未检索瞎猜】我们支持 30 天内随时自动退款！（幻觉：真实政策是 14 天）'
            : '[Ungrounded Guess] You have a 30-day automatic refund window! (Hallucination—actual policy is 14 days)',
      });
      onMissionComplete('m3-3-no-rag');
      onLogChange?.({
        status: 'Hallucination',
        tone: 'danger',
        message: {
          en: 'With RAG OFF, the model guessed "30 days" instead of the real 14-day policy.',
          zh: '关闭 RAG 时模型凭印象瞎猜“30 天”，与真实“14 天”政策严重不符。',
        },
      });
      return;
    }

    if (topK < 3) {
      setAnswer({
        grounded: false,
        text:
          locale === 'zh'
            ? 'Top-K=1 只捞出了 Chunk #1（登录说明），漏掉了 Chunk #2，请把 Top-K 调至 3！'
            : 'Top-K=1 only retrieved Chunk #1 (signup info) and missed Chunk #2. Raise Top-K to 3!',
      });
      onLogChange?.({
        status: 'Top-K Too Low',
        tone: 'amber',
        message: {
          en: 'Top-K=1 missed the refund chunk. Increase Top-K to 3.',
          zh: 'Top-K 过小漏掉了退款片段，请拉高到 3。',
        },
      });
      return;
    }

    setAnswer({
      grounded: true,
      text:
        locale === 'zh'
          ? '根据 [Chunk #2]：购买后 14 天内可联系 group.litework@gmail.com 申请全额退款。'
          : 'Grounded [Chunk #2]: Full refunds are available within 14 days via group.litework@gmail.com.',
    });
    onMissionComplete('m3-3-verify');
    onLogChange?.({
      status: '200 OK · Cited',
      tone: 'emerald',
      message: {
        en: 'RAG retrieved Chunk #2 and grounded the exact 14-day refund policy with citation.',
        zh: 'RAG 成功检索出 Chunk #2 并附带出处引用，精准回答 14 天退款政策。',
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-subtle/55 p-4 space-y-3">
        <div className="rounded-xl border border-border/80 bg-surface px-3.5 py-2.5 text-xs font-semibold text-ink">
          {locale === 'zh'
            ? '用户提问：“LiteLearn 支持几天内退款？”'
            : 'User Prompt: "What is LiteLearn’s refund window?"'}
        </div>

        {stage >= 1 && (
          <SpotlightTarget
            active={activeMissionId === 'm3-3-tune'}
            locale={locale}
            badge={{ en: 'RAG ON + Top-K 3', zh: '开 RAG + Top-K=3' }}
            className="rounded-xl border border-border/80 bg-surface p-3.5 space-y-3"
          >
            <label className="flex min-h-[40px] items-center gap-2.5 text-xs sm:text-sm font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={ragEnabled}
                onChange={(e) => setRagEnabled(e.target.checked)}
                className="h-4 w-4 accent-accent cursor-pointer"
              />
              <Sparkles className="h-4 w-4 text-accent" />
              <span>{locale === 'zh' ? '开启 RAG 知识库检索' : 'Enable RAG Grounding'}</span>
            </label>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-ink-secondary">Top-K Chunks Retrieved:</span>
                <span className="font-bold text-accent">{topK}</span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={1}
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                aria-label="Top-K chunks"
                className="w-full accent-accent cursor-pointer"
              />
            </div>
          </SpotlightTarget>
        )}

        <SpotlightTarget
          active={activeMissionId === 'm3-3-no-rag' || activeMissionId === 'm3-3-verify'}
          locale={locale}
        >
          <button
            type="button"
            onClick={askAssistant}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            <MessageSquare className="h-4 w-4" />
            <span>{locale === 'zh' ? '向助手提问' : 'Ask Assistant'}</span>
          </button>
        </SpotlightTarget>
      </div>

      <div className="rounded-2xl border border-border/70 bg-canvas p-4 space-y-3">
        {ragEnabled && stage >= 1 && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-mono font-bold uppercase text-ink-secondary">
              {locale === 'zh' ? `已检索 Top-${topK} 片段` : `Retrieved Top-${topK} Snippets`}
            </p>
            {POLICY_CHUNKS.slice(0, topK).map((c) => (
              <div
                key={c.id}
                className="rounded-lg border border-border/70 bg-surface px-3 py-2 text-xs text-ink"
              >
                <span className="font-mono font-bold text-accent mr-2">{c.tag}</span>
                {c.text[locale]}
              </div>
            ))}
          </div>
        )}

        {answer && (
          <div
            className={`rounded-xl border p-3.5 flex items-start gap-2.5 ${
              answer.grounded
                ? 'border-success/40 bg-success/10'
                : 'border-danger/40 bg-danger/10'
            }`}
          >
            {answer.grounded ? (
              <BookCheck className="h-4 w-4 text-success-ink shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-danger-ink shrink-0 mt-0.5" />
            )}
            <p className="text-xs sm:text-sm font-medium text-ink leading-relaxed">
              {answer.text}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}