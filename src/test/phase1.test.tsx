import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UI_COPY } from '@/i18n/dictionary';
import { LOCALE_STORAGE_KEY } from '@/i18n/types';
import { LocaleProvider, useLocale } from '@/i18n/LocaleProvider';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { CURRICULUM_ROADMAP, getAllRoadmapUnits } from '@/curriculum/roadmap';
import { HeroMcpSandbox } from '@/components/landing/HeroMcpSandbox';

function collectLocalizedNodes(
  node: unknown,
  path = 'root',
  out: Array<{ path: string; en: unknown; zh: unknown }> = []
) {
  if (!node || typeof node !== 'object') return out;
  if ('en' in node && 'zh' in node) {
    const obj = node as { en: unknown; zh: unknown };
    out.push({ path, en: obj.en, zh: obj.zh });
    return out;
  }
  if (Array.isArray(node)) {
    node.forEach((item, idx) => collectLocalizedNodes(item, `${path}[${idx}]`, out));
    return out;
  }
  for (const [k, v] of Object.entries(node)) {
    collectLocalizedNodes(v, `${path}.${k}`, out);
  }
  return out;
}

function LocaleProbe() {
  const { locale, setLocale } = useLocale();
  return (
    <div>
      <span data-testid="active-locale">{locale}</span>
      <button type="button" onClick={() => setLocale('zh')}>
        switch-zh
      </button>
    </div>
  );
}

describe('Phase 1: i18n, Roadmap, and Hero MCP Sandbox', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('has non-empty en and zh strings for every entry in UI_COPY', () => {
    const entries = collectLocalizedNodes(UI_COPY, 'UI_COPY');
    expect(entries.length).toBeGreaterThan(40);
    for (const entry of entries) {
      expect(typeof entry.en, `${entry.path}.en`).toBe('string');
      expect(typeof entry.zh, `${entry.path}.zh`).toBe('string');
      expect((entry.en as string).trim().length, `${entry.path}.en non-empty`).toBeGreaterThan(0);
      expect((entry.zh as string).trim().length, `${entry.path}.zh non-empty`).toBeGreaterThan(0);
    }
  });

  it('defines 6 levels, 18 units, Unit 1.1 unauthenticated free, and 6 account-starter units', () => {
    expect(CURRICULUM_ROADMAP).toHaveLength(6);
    const units = getAllRoadmapUnits();
    expect(units).toHaveLength(18);
    const freeCodes = units.filter((u) => u.access === 'free').map((u) => u.code);
    expect(freeCodes).toEqual(['1.1']);
    const accountCodes = units.filter((u) => u.access === 'account').map((u) => u.code);
    expect(accountCodes).toEqual(['1.2', '1.3', '2.1', '2.2', '3.1', '4.1']);

    const entries = collectLocalizedNodes(CURRICULUM_ROADMAP, 'CURRICULUM_ROADMAP');
    for (const entry of entries) {
      expect((entry.en as string).trim().length, `${entry.path}.en`).toBeGreaterThan(0);
      expect((entry.zh as string).trim().length, `${entry.path}.zh`).toBeGreaterThan(0);
    }
  });

  it('defaults LocaleProvider to en and persists explicit switch to localStorage', () => {
    render(
      <LocaleProvider>
        <LocaleProbe />
      </LocaleProvider>
    );
    expect(screen.getByTestId('active-locale')).toHaveTextContent('en');
    fireEvent.click(screen.getByText('switch-zh'));
    expect(screen.getByTestId('active-locale')).toHaveTextContent('zh');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('zh');
  });

  it('runs HeroMcpSandbox and switches language without resetting active state', () => {
    render(
      <ThemeProvider>
        <LocaleProvider>
          <LocaleProbe />
          <HeroMcpSandbox />
        </LocaleProvider>
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Check my calendar/i }));
    expect(screen.getAllByText('POST /api/chat').length).toBeGreaterThan(0);

    // Switch to Chinese mid-run: trace stays active, text translates
    fireEvent.click(screen.getByText('switch-zh'));
    expect(screen.getByText(UI_COPY.heroSandbox.title.zh)).toBeInTheDocument();
    expect(screen.getAllByText('POST /api/chat').length).toBeGreaterThan(0);
  });
});