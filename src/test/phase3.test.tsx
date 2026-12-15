import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { GLOSSARY_TERMS } from '@/curriculum/glossary';
import { FULL_IMPLEMENTED_UNITS, getLessonUnitBySlugs } from '@/curriculum/units';
import { SIMULATOR_REGISTRY } from '@/components/simulators/SimulatorRegistry';
import { UI_COPY } from '@/i18n/dictionary';
import { TUTOR_DAILY_LIMITS } from '@/lib/entitlements';
import { withBasePath } from '@/lib/assets';
import { AppProviders } from '@/components/providers/AppProviders';
import { LessonWorkspace } from '@/components/lesson/LessonWorkspace';

const authMock = vi.hoisted(() => ({
  useSession: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('next-auth/react', () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  useSession: authMock.useSession,
  signIn: authMock.signIn,
  signOut: authMock.signOut,
}));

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

describe('Phase 3: Progressive Sandbox Reveal, Centered Quiz & Logo', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', 'true');
    authMock.useSession.mockReturnValue({ status: 'unauthenticated', data: null });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('prefixes assets cleanly with withBasePath for localhost vs GitHub Pages', () => {
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', '');
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '');
    expect(withBasePath('/litelearn-logo.jpeg')).toBe('/litelearn-logo.jpeg');

    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/litelearn');
    expect(withBasePath('/litelearn-logo.jpeg')).toBe('/litelearn/litelearn-logo.jpeg');
  });

  it('has 100% non-empty en/zh strings and 3 progressive steps across Modules 1–2', () => {
    const glossaryEntries = collectLocalizedNodes(GLOSSARY_TERMS, 'GLOSSARY_TERMS');
    expect(glossaryEntries.length).toBeGreaterThanOrEqual(30);
    for (const entry of glossaryEntries) {
      expect((entry.en as string).trim().length, `${entry.path}.en`).toBeGreaterThan(0);
      expect((entry.zh as string).trim().length, `${entry.path}.zh`).toBeGreaterThan(0);
    }

    expect(FULL_IMPLEMENTED_UNITS.length).toBeGreaterThanOrEqual(6);
    for (const unit of FULL_IMPLEMENTED_UNITS) {
      expect(SIMULATOR_REGISTRY[unit.simulatorId], `Simulator ${unit.simulatorId}`).toBeDefined();
      expect(unit.steps).toHaveLength(3);
      expect(unit.missions).toHaveLength(3);
      expect(unit.quiz).toHaveLength(2);

      const unitEntries = collectLocalizedNodes(unit, `Unit_${unit.code}`);
      for (const entry of unitEntries) {
        expect((entry.en as string).trim().length, `${entry.path}.en`).toBeGreaterThan(0);
        expect((entry.zh as string).trim().length, `${entry.path}.zh`).toBeGreaterThan(0);
      }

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

  it('progressively reveals Unit 1.1 simulator layers per step and supports Full Sandbox toggle', () => {
    const unit11 = getLessonUnitBySlugs('llms-101', 'tokenizer-context')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit11} />
      </AppProviders>
    );

    // Step 1: only prompt + token chunks visible
    expect(screen.getByText('中文 Prompt')).toBeInTheDocument();
    expect(screen.queryByText(/Context Window \(8,192 max\)/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Lite \(\$0\.10\/1M\)/i)).not.toBeInTheDocument();

    // Advance to Step 2: Context Window appears, Frontier switcher still hidden
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    expect(screen.getByText(/Context Window \(8,192 max\)/i)).toBeInTheDocument();
    expect(screen.queryByText(/Lite \(\$0\.10\/1M\)/i)).not.toBeInTheDocument();

    // Full Sandbox toggle reveals everything
    fireEvent.click(screen.getByRole('button', { name: /Full Sandbox/i }));
    expect(screen.getByText(/Lite \(\$0\.10\/1M\)/i)).toBeInTheDocument();
  });

  it('runs Unit 1.2 progressive steps, centered 1-question-at-a-time Quiz, and Celebration card', () => {
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', '');
    authMock.useSession.mockReturnValue({
      status: 'authenticated',
      data: {
        user: {
          id: 'u-starter',
          name: 'Starter Builder',
          email: 'starter@example.com',
          planTier: 'free',
          effectiveTier: 'free',
          preferredLocale: 'en',
        },
      },
    });
    const unit12 = getLessonUnitBySlugs('llms-101', 'temperature-hallucinations')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit12} />
      </AppProviders>
    );

    // Step 1: Glossary + High temp mission (Schema checkbox not yet revealed)
    fireEvent.click(screen.getByRole('button', { name: 'Temperature' }));
    expect(screen.getByRole('note')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Enforce JSON Schema/i)).not.toBeInTheDocument();

    const slider = screen.getByLabelText(/Temperature:/i);
    fireEvent.change(slider, { target: { value: '1.4' } });
    fireEvent.click(screen.getByRole('button', { name: /Run Model/i }));
    expect(screen.getByText(/✓ Step ready!/i)).toBeInTheDocument();

    // Step 2: Low temp mission
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.change(slider, { target: { value: '0.1' } });
    fireEvent.click(screen.getByRole('button', { name: /Run Model/i }));
    expect(screen.getByText(/2 \/ 3 completed/i)).toBeInTheDocument();

    // Step 3: Schema Mode revealed & completed
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByLabelText(/Enforce JSON Schema/i));
    fireEvent.click(screen.getByRole('button', { name: /Run Model/i }));
    expect(screen.getByText(/3 \/ 3 completed/i)).toBeInTheDocument();

    // Centered Quiz Mode: hides simulator and shows Question 1 of 2
    fireEvent.click(screen.getByRole('button', { name: /Start Quick Check/i }));
    expect(screen.queryByRole('button', { name: /Run Model/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Question 1 of 2/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /0\.0 – 0\.2/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next Question/i }));

    expect(screen.getByText(/Question 2 of 2/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /No—if the model lacks facts/i }));
    fireEvent.click(screen.getByRole('button', { name: /Complete Unit/i }));

    // Unit Complete Celebration Card
    expect(screen.getByText(/Unit Complete!/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Continue to Next Unit \(1\.3\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Review Sandbox/i })).toBeInTheDocument();
  });

  it('progressively reveals Server panel in Unit 2.2 and blocks $1 tampering', () => {
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', '');
    authMock.useSession.mockReturnValue({
      status: 'authenticated',
      data: {
        user: {
          id: 'u-starter',
          name: 'Starter Builder',
          email: 'starter@example.com',
          planTier: 'free',
          effectiveTier: 'free',
          preferredLocale: 'en',
        },
      },
    });
    const unit22 = getLessonUnitBySlugs('servers-apis', 'checkout-price-hack')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit22} />
      </AppProviders>
    );

    // Step 1: Only Browser DevTools visible
    expect(screen.queryByLabelText(/Enable Server-Side DB Price Lookup/i)).not.toBeInTheDocument();
    const priceInput = screen.getByLabelText(/clientPrice payload/i);
    fireEvent.change(priceInput, { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Pay Now/i }));
    expect(screen.getByText(/1 \/ 3 completed/i)).toBeInTheDocument();

    // Step 2: Backend Server panel revealed
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByLabelText(/Enable Server-Side DB Price Lookup/i));
    expect(screen.getByText(/2 \/ 3 completed/i)).toBeInTheDocument();

    // Step 3: Re-run Pay with $1 -> 400 Price Tampering Rejected
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByRole('button', { name: /Pay Now/i }));
    expect(screen.getByText(/3 \/ 3 completed/i)).toBeInTheDocument();
    expect(screen.getAllByText(/400 Price Tampering Rejected/i).length).toBeGreaterThan(0);
  });

  it('shows bilingual Upgrade Gate for paid Unit 2.3 when on Free plan', () => {
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', '');
    authMock.useSession.mockReturnValue({
      status: 'authenticated',
      data: {
        user: {
          id: 'u-starter',
          name: 'Starter Builder',
          email: 'starter@example.com',
          planTier: 'free',
          effectiveTier: 'free',
          preferredLocale: 'en',
        },
      },
    });
    const unit23 = getLessonUnitBySlugs('servers-apis', 'json-api-contracts')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit23} />
      </AppProviders>
    );

    expect(screen.getByText(/Pro \/ Lifetime Interactive Lab/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Unlock All 18 Labs/i })).toBeInTheDocument();
  });

  it('intercepts Unit 1.1 -> 1.2 transition for unauthenticated guests with Continue with Google modal', () => {
    const unit11 = getLessonUnitBySlugs('llms-101', 'tokenizer-context')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit11} />
      </AppProviders>
    );

    // Complete 1.1 missions & quiz
    fireEvent.click(screen.getByRole('button', { name: /中文 Prompt/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByRole('button', { name: /Paste Long PDF/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByRole('button', { name: /Frontier/i }));
    fireEvent.click(screen.getByRole('button', { name: /Start Quick Check/i }));

    fireEvent.click(screen.getByRole('button', { name: unit11.quiz[0].options.find((o) => o.id === unit11.quiz[0].correctOptionId)!.text.en }));
    fireEvent.click(screen.getByRole('button', { name: /Next Question/i }));
    fireEvent.click(screen.getByRole('button', { name: unit11.quiz[1].options.find((o) => o.id === unit11.quiz[1].correctOptionId)!.text.en }));
    fireEvent.click(screen.getByRole('button', { name: /Complete Unit/i }));

    fireEvent.click(screen.getByRole('button', { name: /Continue to Next Unit \(1\.2\)/i }));
    expect(screen.getByText('Sign in to Continue to Unit 1.2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue with Google/i })).toBeInTheDocument();
  });
});