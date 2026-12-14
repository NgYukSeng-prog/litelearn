import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { GLOSSARY_TERMS } from '@/curriculum/glossary';
import { FULL_IMPLEMENTED_UNITS, getLessonUnitBySlugs } from '@/curriculum/units';
import { SIMULATOR_REGISTRY } from '@/components/simulators/SimulatorRegistry';
import { UI_COPY } from '@/i18n/dictionary';
import { TUTOR_DAILY_LIMITS } from '@/lib/entitlements';
import { AppProviders } from '@/components/providers/AppProviders';
import { LessonWorkspace } from '@/components/lesson/LessonWorkspace';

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

describe('Phase 3: Curriculum Completeness, Glossary & Modules 1–2 Interactive Labs', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('has 100% non-empty en/zh strings across GLOSSARY_TERMS and Modules 1–2', () => {
    const glossaryEntries = collectLocalizedNodes(GLOSSARY_TERMS, 'GLOSSARY_TERMS');
    expect(glossaryEntries.length).toBeGreaterThanOrEqual(30);
    for (const entry of glossaryEntries) {
      expect((entry.en as string).trim().length, `${entry.path}.en`).toBeGreaterThan(0);
      expect((entry.zh as string).trim().length, `${entry.path}.zh`).toBeGreaterThan(0);
    }

    expect(FULL_IMPLEMENTED_UNITS).toHaveLength(6);
    for (const unit of FULL_IMPLEMENTED_UNITS) {
      expect(SIMULATOR_REGISTRY[unit.simulatorId], `Simulator ${unit.simulatorId}`).toBeDefined();
      expect(unit.steps.length).toBeGreaterThanOrEqual(2);
      expect(unit.missions.length).toBe(3);
      expect(unit.quiz.length).toBe(2);

      const unitEntries = collectLocalizedNodes(unit, `Unit_${unit.code}`);
      for (const entry of unitEntries) {
        expect((entry.en as string).trim().length, `${entry.path}.en`).toBeGreaterThan(0);
        expect((entry.zh as string).trim().length, `${entry.path}.zh`).toBeGreaterThan(0);
      }

      // Every [[termId]] marker in step bodies must exist in GLOSSARY_TERMS
      for (const step of unit.steps) {
        for (const text of [step.body.en, step.body.zh]) {
          const matches = text.matchAll(/\[\[([a-z0-9-]+)(?:\|[^\]]+)?\]\]/gi);
          for (const m of matches) {
            expect(GLOSSARY_TERMS[m[1]], `Missing glossary term ${m[1]}`).toBeDefined();
          }
        }
      }
    }
  });

  it('matches pricing copy daily AI Tutor limits with entitlements.ts', () => {
    const freeTier = UI_COPY.pricing.tiers.find((t) => t.id === 'free')!;
    const lifetimeTier = UI_COPY.pricing.tiers.find((t) => t.id === 'lifetime')!;
    const proTier = UI_COPY.pricing.tiers.find((t) => t.id === 'pro')!;

    expect(freeTier.features.some((f) => f.en.includes(`${TUTOR_DAILY_LIMITS.free}`))).toBe(true);
    expect(lifetimeTier.features.some((f) => f.en.includes(`${TUTOR_DAILY_LIMITS.lifetime}`))).toBe(true);
    expect(proTier.features.some((f) => f.en.includes(`${TUTOR_DAILY_LIMITS.pro}`))).toBe(true);
  });

  it('auto-checks missions and gates unit completion on quiz + missions in Unit 1.2', () => {
    const unit12 = getLessonUnitBySlugs('llms-101', 'temperature-hallucinations')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit12} />
      </AppProviders>
    );

    // Step 1 glossary button toggles inline definition card
    fireEvent.click(screen.getByRole('button', { name: 'Temperature' }));
    expect(screen.getByRole('note')).toBeInTheDocument();

    // Complete Mission 1: High temp >= 1.2 -> Run
    const slider = screen.getByLabelText(/Temperature:/i);
    fireEvent.change(slider, { target: { value: '1.4' } });
    fireEvent.click(screen.getByRole('button', { name: /Run Model/i }));
    expect(screen.getByText('1 / 3')).toBeInTheDocument();

    // Complete Mission 2: Low temp <= 0.2 -> Run
    fireEvent.change(slider, { target: { value: '0.1' } });
    fireEvent.click(screen.getByRole('button', { name: /Run Model/i }));
    expect(screen.getByText('2 / 3')).toBeInTheDocument();

    // Complete Mission 3: Enable Schema Mode -> Run
    fireEvent.click(screen.getByLabelText(/Enforce JSON Schema/i));
    fireEvent.click(screen.getByRole('button', { name: /Run Model/i }));
    expect(screen.getByText('3 / 3')).toBeInTheDocument();

    // Answer both Micro-Quiz questions -> marks Unit Complete
    fireEvent.click(screen.getByRole('button', { name: /0\.0 – 0\.2/i }));
    fireEvent.click(screen.getByRole('button', { name: /No—if the model lacks facts/i }));
    expect(screen.getByText('Unit Complete')).toBeInTheDocument();
  });

  it('auto-checks checkout price-hack missions in Unit 2.2', () => {
    const unit22 = getLessonUnitBySlugs('servers-apis', 'checkout-price-hack')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit22} />
      </AppProviders>
    );

    const priceInput = screen.getByLabelText(/clientPrice payload/i);
    fireEvent.change(priceInput, { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Pay Now/i }));
    expect(screen.getByText('1 / 3')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Enable Server-Side DB Price Lookup/i));
    expect(screen.getByText('2 / 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Pay Now/i }));
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
    expect(screen.getAllByText(/400 Price Tampering Rejected/i).length).toBeGreaterThan(0);
  });

  it('shows bilingual Upgrade Gate for paid Unit 2.3 when on Free plan', () => {
    const unit23 = getLessonUnitBySlugs('servers-apis', 'json-api-contracts')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit23} />
      </AppProviders>
    );

    expect(screen.getByText(/Pro \/ Lifetime Interactive Lab/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Unlock All 18 Labs/i })).toBeInTheDocument();
  });
});