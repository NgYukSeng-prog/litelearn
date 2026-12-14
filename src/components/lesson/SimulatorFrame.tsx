'use client';

import React from 'react';
import { Eye, RotateCcw, Sparkles, Terminal } from 'lucide-react';
import type { SimulatorLogEntry } from '@/curriculum/types';
import type { Locale } from '@/i18n/types';

export function SimulatorFrame({
  title,
  locale,
  logEntry,
  fullSandbox,
  onToggleFullSandbox,
  onReset,
  children,
}: {
  title: string;
  locale: Locale;
  logEntry: SimulatorLogEntry | null;
  fullSandbox: boolean;
  onToggleFullSandbox: () => void;
  onReset: () => void;
  children: React.ReactNode;
}) {
  const toneClasses: Record<SimulatorLogEntry['tone'], string> = {
    neutral: 'bg-surface text-ink-secondary border-border/70',
    indigo: 'bg-accent/12 text-accent border-accent/25',
    amber: 'bg-spark/15 text-spark-ink border-spark/30',
    emerald: 'bg-success/15 text-success-ink border-success/30',
    danger: 'bg-danger/12 text-danger-ink border-danger/25',
  };

  const activeTone = logEntry?.tone ?? 'neutral';

  return (
    <div className="flex flex-col rounded-2xl border border-border/75 bg-surface shadow-md shadow-ink/5 overflow-hidden min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-subtle/50 px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="h-4 w-4 text-accent shrink-0" />
          <span className="text-xs sm:text-sm font-bold text-ink truncate">
            {title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${toneClasses[activeTone]}`}
          >
            {logEntry?.status ?? (locale === 'zh' ? '就绪' : 'Ready')}
          </span>
          <button
            type="button"
            onClick={onToggleFullSandbox}
            aria-pressed={fullSandbox}
            className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              fullSandbox
                ? 'border-accent/40 bg-accent/10 text-accent'
                : 'border-border/80 bg-surface text-ink-secondary hover:text-ink'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>{locale === 'zh' ? '显示全部' : 'Full Sandbox'}</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-border/80 bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{locale === 'zh' ? '重置' : 'Reset'}</span>
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-1 min-w-0">{children}</div>

      <div className="border-t border-border/70 bg-subtle/40 px-4 py-2.5 flex items-center gap-2.5 min-w-0">
        <Sparkles className="h-4 w-4 text-accent shrink-0" />
        <p className="text-xs sm:text-sm text-ink leading-snug min-w-0 flex-1">
          <span className="font-semibold text-ink-secondary mr-1.5">
            {locale === 'zh' ? '原理提示：' : 'What just happened:'}
          </span>
          {logEntry
            ? logEntry.message[locale]
            : locale === 'zh'
            ? '操作上方高亮控件，这里会即时告诉你底层发生了什么。'
            : 'Interact with the highlighted control above to see how the system responds.'}
        </p>
      </div>
    </div>
  );
}