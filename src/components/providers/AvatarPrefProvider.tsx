'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  AVATAR_ANIMATION_STORAGE_KEY,
  normalizeAvatarAnimation,
  type AvatarAnimationStyle,
} from '@/lib/avatar/animations';
import { useAuthState } from './AuthStateContext';

interface AvatarPrefContextValue {
  avatarAnimation: AvatarAnimationStyle;
  setAvatarAnimation: (next: AvatarAnimationStyle) => void;
}

const AvatarPrefContext = createContext<AvatarPrefContextValue>({
  avatarAnimation: 'none',
  setAvatarAnimation: () => {},
});

export function AvatarPrefProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status, user } = useAuthState();
  const [avatarAnimation, setAvatarAnimationState] =
    useState<AvatarAnimationStyle>('none');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AVATAR_ANIMATION_STORAGE_KEY);
      if (saved) {
        setAvatarAnimationState(normalizeAvatarAnimation(saved));
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    if (status === 'authenticated' && user?.avatarAnimation) {
      const normalized = normalizeAvatarAnimation(user.avatarAnimation);
      setAvatarAnimationState(normalized);
      try {
        window.localStorage.setItem(AVATAR_ANIMATION_STORAGE_KEY, normalized);
      } catch {
        // Ignore storage errors
      }
    }
  }, [status, user?.avatarAnimation]);

  const setAvatarAnimation = useCallback((next: AvatarAnimationStyle) => {
    const normalized = normalizeAvatarAnimation(next);
    setAvatarAnimationState(normalized);
    try {
      window.localStorage.setItem(AVATAR_ANIMATION_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  return (
    <AvatarPrefContext.Provider value={{ avatarAnimation, setAvatarAnimation }}>
      {children}
    </AvatarPrefContext.Provider>
  );
}

export function useAvatarAnimation() {
  return useContext(AvatarPrefContext);
}