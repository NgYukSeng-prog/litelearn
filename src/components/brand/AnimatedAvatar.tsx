'use client';

import React from 'react';
import {
  normalizeAvatarAnimation,
  type AvatarAnimationStyle,
} from '@/lib/avatar/animations';
import { withBasePath } from '@/lib/assets';
import { useMotionPreference } from '@/components/providers/MotionPrefProvider';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<AvatarSize, { box: string; text: string; bot: string }> = {
  xs: { box: 'h-6 w-6', text: 'text-[10px]', bot: 'h-3 w-3 -bottom-0.5 -right-0.5' },
  sm: { box: 'h-9 w-9', text: 'text-xs', bot: 'h-4 w-4 -bottom-0.5 -right-0.5' },
  md: { box: 'h-12 w-12', text: 'text-sm', bot: 'h-5 w-5 -bottom-1 -right-1' },
  lg: { box: 'h-16 w-16', text: 'text-lg', bot: 'h-6 w-6 -bottom-1 -right-1' },
};

function getInitials(name?: string | null): string {
  const cleaned = (name || 'LL').trim();
  if (!cleaned) return 'LL';
  const parts = cleaned.split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('') || 'LL';
}

export function AnimatedAvatar({
  name,
  image,
  animation = 'none',
  size = 'md',
  className = '',
}: {
  name?: string | null;
  image?: string | null;
  animation?: AvatarAnimationStyle | string;
  size?: AvatarSize;
  className?: string;
}) {
  const { reducedMotion } = useMotionPreference();
  const mode = normalizeAvatarAnimation(animation);
  const activeMode: AvatarAnimationStyle = reducedMotion ? 'none' : mode;
  const dims = SIZE_CLASSES[size];
  const initials = getInitials(name);

  return (
    <span
      data-avatar-animation={mode}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${dims.box} ${
        activeMode === 'float' ? 'litelearn-avatar-float' : ''
      } ${className}`}
    >
      {/* Pulse Glow */}
      {activeMode === 'pulse' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full litelearn-avatar-pulse"
        />
      )}

      {/* Shimmer Rotating Prism Ring */}
      {activeMode === 'shimmer' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[3px] rounded-full litelearn-avatar-shimmer"
        />
      )}

      {/* Orbiting 4-Point Golden Spark */}
      {activeMode === 'orbit' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full litelearn-avatar-orbit"
        >
          <svg
            viewBox="0 0 16 16"
            className={`absolute -top-1 left-1/2 -translate-x-1/2 ${
              size === 'xs' ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'
            } text-[#F59E0B] drop-shadow-xs`}
            fill="currentColor"
          >
            <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2Z" />
          </svg>
        </span>
      )}

      {/* Core Avatar Circle */}
      <span
        className={`relative z-10 inline-flex h-full w-full items-center justify-center overflow-hidden rounded-full border bg-accent/15 font-extrabold text-accent ${
          mode === 'bot'
            ? 'border-accent/60 ring-2 ring-accent/20'
            : activeMode === 'shimmer'
            ? 'border-surface bg-surface'
            : 'border-border bg-accent/15'
        }`}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={name || 'User avatar'}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className={`leading-none select-none ${dims.text}`}>{initials}</span>
        )}
      </span>

      {/* AI Bot Badge Frame Accent (kept visible gently even in static/reduced state when selected) */}
      {mode === 'bot' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute z-20 inline-flex items-center justify-center overflow-hidden rounded-full border border-surface bg-[#FAF7F2] shadow-sm ${dims.bot} ${
            !reducedMotion ? 'litelearn-avatar-bot' : ''
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath('/litelearn-logo.jpeg')}
            alt=""
            className="h-full w-full object-cover"
          />
        </span>
      )}
    </span>
  );
}