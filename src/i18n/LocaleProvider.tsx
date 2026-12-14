'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_STORAGE_KEY,
  type Locale,
  type LocalizedText,
  pickText,
} from './types';
import { useAuthState } from '@/components/providers/AuthStateContext';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: (text: LocalizedText) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function syncLocaleToServer(next: Locale) {
  if (typeof window === 'undefined') return;
  fetch('/api/preferences', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ preferredLocale: next }),
  }).catch(() => {
    // Ignore transient network errors
  });
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  // Always start at DEFAULT_LOCALE ('en') for SSR & first-time visitors
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const { status, user, isStaticPreview } = useAuthState();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(saved) && saved !== DEFAULT_LOCALE) {
        setLocaleState(saved);
        return;
      }
    } catch {
      // Ignore storage access errors
    }
    if (status === 'authenticated' && user?.preferredLocale && isLocale(user.preferredLocale)) {
      setLocaleState(user.preferredLocale);
    }
  }, [status, user?.preferredLocale]);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
  }, [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      if (status === 'authenticated' && !isStaticPreview) {
        syncLocaleToServer(next);
      }
    },
    [status, isStaticPreview]
  );

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === 'en' ? 'zh' : 'en';
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      if (status === 'authenticated' && !isStaticPreview) {
        syncLocaleToServer(next);
      }
      return next;
    });
  }, [status, isStaticPreview]);

  const t = useCallback(
    (text: LocalizedText) => pickText(text, locale),
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, toggleLocale, t }),
    [locale, setLocale, toggleLocale, t]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside a LocaleProvider');
  }
  return ctx;
}