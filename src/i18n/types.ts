export type Locale = 'en' | 'zh';

export interface LocalizedText {
  en: string;
  zh: string;
}

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_STORAGE_KEY = 'litelearn_locale';

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'zh';
}

export function pickText(text: LocalizedText, locale: Locale): string {
  return locale === 'zh' ? text.zh : text.en;
}