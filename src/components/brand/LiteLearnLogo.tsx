import React from 'react';
import { withBasePath } from '@/lib/assets';

export function LiteLearnLogo({
  compact = false,
  iconOnly = false,
  size = 'md',
  className = '',
}: {
  compact?: boolean;
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClasses =
    size === 'sm'
      ? 'h-7 w-7 rounded-lg'
      : size === 'lg'
      ? 'h-10 w-10 rounded-xl'
      : 'h-9 w-9 rounded-xl';

  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <span
        className={`relative inline-flex shrink-0 overflow-hidden border border-border/80 bg-[#FAF7F2] shadow-xs dark:border-white/15 ${sizeClasses}`}
      >
        <img
          src={withBasePath('/litelearn-logo.jpeg')}
          alt="LiteLearn AI Bot"
          className="h-full w-full object-cover"
        />
      </span>
      {!iconOnly && (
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
      )}
    </span>
  );
}