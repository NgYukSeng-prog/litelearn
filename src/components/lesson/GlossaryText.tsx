'use client';

import React, { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { GLOSSARY_TERMS } from '@/curriculum/glossary';
import type { Locale } from '@/i18n/types';

interface Segment {
  kind: 'text' | 'term';
  value: string;
  termId?: string;
}

function parseSegments(raw: string): Segment[] {
  const regex = /\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/gi;
  const segments: Segment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: 'text', value: raw.slice(lastIndex, match.index) });
    }
    const termId = match[1];
    const label = match[2] ?? GLOSSARY_TERMS[termId]?.term ?? termId;
    segments.push({ kind: 'term', value: label, termId });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    segments.push({ kind: 'text', value: raw.slice(lastIndex) });
  }
  return segments;
}

export function GlossaryText({
  text,
  locale,
}: {
  text: string;
  locale: Locale;
}) {
  const [activeTermId, setActiveTermId] = useState<string | null>(null);
  const segments = parseSegments(text);
  const activeTerm = activeTermId ? GLOSSARY_TERMS[activeTermId] : null;

  return (
    <div className="space-y-2.5">
      <p className="text-sm sm:text-base text-ink leading-relaxed">
        {segments.map((seg, idx) => {
          if (seg.kind === 'text' || !seg.termId) {
            return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
          }
          const isSelected = activeTermId === seg.termId;
          return (
            <button
              key={`${seg.termId}-${idx}`}
              type="button"
              onClick={() =>
                setActiveTermId((prev) =>
                  prev === seg.termId ? null : seg.termId!
                )
              }
              aria-expanded={isSelected}
              className={`inline border-b-2 border-dotted font-semibold transition-colors cursor-pointer px-0.5 rounded-xs ${
                isSelected
                  ? 'border-accent bg-accent/15 text-accent'
                  : 'border-accent/60 text-accent hover:bg-accent/10'
              }`}
            >
              {seg.value}
            </button>
          );
        })}
      </p>

      {activeTerm && (
        <div
          role="note"
          className="rounded-xl border border-accent/30 bg-accent/5 p-3.5 text-xs sm:text-sm space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-accent">
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>{activeTerm.term}</span>
            </span>
            <button
              type="button"
              onClick={() => setActiveTermId(null)}
              aria-label="Close glossary card"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-ink leading-relaxed">
            {activeTerm.definition[locale]}
          </p>
          <p className="text-ink-secondary italic leading-relaxed">
            {locale === 'zh' ? '生活类比：' : 'Analogy: '}
            {activeTerm.analogy[locale]}
          </p>
        </div>
      )}
    </div>
  );
}