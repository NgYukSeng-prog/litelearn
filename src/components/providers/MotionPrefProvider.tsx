'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';

export const REDUCED_MOTION_STORAGE_KEY = 'litelearn_reduced_motion';

interface MotionPrefContextValue {
  reducedMotion: boolean;
  setReducedMotion: (next: boolean) => void;
  toggleReducedMotion: () => void;
}

const MotionPrefContext = createContext<MotionPrefContextValue>({
  reducedMotion: false,
  setReducedMotion: () => {},
  toggleReducedMotion: () => {},
});

export function MotionPrefProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotionState] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REDUCED_MOTION_STORAGE_KEY);
      if (saved === 'true') {
        setReducedMotionState(true);
        document.documentElement.dataset.reducedMotion = 'true';
      } else {
        delete document.documentElement.dataset.reducedMotion;
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setReducedMotion = useCallback((next: boolean) => {
    setReducedMotionState(next);
    try {
      window.localStorage.setItem(REDUCED_MOTION_STORAGE_KEY, next ? 'true' : 'false');
    } catch {
      // Ignore storage errors
    }
    if (typeof document !== 'undefined') {
      if (next) {
        document.documentElement.dataset.reducedMotion = 'true';
      } else {
        delete document.documentElement.dataset.reducedMotion;
      }
    }
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setReducedMotion(!reducedMotion);
  }, [reducedMotion, setReducedMotion]);

  return (
    <MotionPrefContext.Provider
      value={{ reducedMotion, setReducedMotion, toggleReducedMotion }}
    >
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </MotionPrefContext.Provider>
  );
}

export function useMotionPreference() {
  return useContext(MotionPrefContext);
}