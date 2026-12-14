'use client';

import React from 'react';
import { RotateCcw, Terminal } from 'lucide-react';
import type { SimulatorLogEntry } from '@/curriculum/types';
import type { Locale } from '@/i18n/types';

export function SimulatorFrame({
  title,
  locale,
  logEntry,
  onReset,
  children,
}: {
  title: string;
  locale: Locale;
  logEntry: SimulatorLogEntry | null;
  onReset: () => void;
  children: React.ReactNode;
}) {
  const toneClasses: Record<SimulatorLogEntry['tone'], string> = {
    neutral: 'bg-surface text-ink-secondary border-border',
    indigo: 'bg-accent/15 text-accent border-accent/30',
    amber: 'bg-spark/15 text-spark-ink border-spark/30',
    emerald: 'bg-success/15 text-success-ink border-success/30',
    danger: 'bg-danger/15 text-danger-ink border-danger/30',
  };

  const activeTone = logEntry?.tone ?? 'neutral';

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-surface shadow-sm overflow-hidden min-w-0">
      {/* Top Simulator Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-subtle/70 px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="h-4 w-4 text-accent shrink-0" />
          <span className="text-xs sm:text-sm font-bold text-ink truncate">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${toneClasses[activeTone]}`}
          >
            {logEntry?.status ?? (locale === 'zh' ? '就绪' : 'Ready')}
          </span>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{locale === 'zh' ? '重置演示' : 'Reset Demo'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Stage */}
      <div className="p-4 sm:p-5 flex-1 min-w-0">{children}</div>

      {/* Persistent "What just happened?" Event Log Strip */}
      <div className="border-t border-border bg-canvas px-4 py-3 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-secondary">
            {locale === 'zh' ? '刚才发生了什么？' : 'What just happened?'}
          </span>
          {logEntry && (
            <span className="font-mono text-[11px] font-semibold text-accent">
              {logEntry.status}
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-ink leading-relaxed">
          {logEntry
            ? logEntry.message[locale]
            : locale === 'zh'
            ? '在上方操作沙盒控件，这里会实时解释每一步背后的底层原理。'
            : 'Interact with the sandbox above—each action logs the real underlying mechanism here.'}
        </p>
      </div>
    </div>
  );
}