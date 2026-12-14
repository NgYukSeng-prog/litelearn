import React from 'react';

export function LiteLearnLogo({
  compact = false,
  className = '',
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="28"
          height="28"
          rx="8"
          className="fill-accent"
        />
        <path
          d="M9.5 11.5L16 8L22.5 11.5V20.5L16 24L9.5 20.5V11.5Z"
          stroke="white"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M16 14.5V24M16 14.5L22.5 11.5M16 14.5L9.5 11.5"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.85"
        />
        <circle cx="16" cy="14.5" r="2.6" className="fill-spark" />
      </svg>
      <span className="flex items-baseline gap-1.5 min-w-0">
        <span className="font-bold tracking-tight text-lg text-ink truncate">
          LiteLearn
        </span>
        {!compact && (
          <span className="hidden sm:inline-block text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-subtle text-ink-secondary border border-border">
            LiteWork
          </span>
        )}
      </span>
    </span>
  );
}