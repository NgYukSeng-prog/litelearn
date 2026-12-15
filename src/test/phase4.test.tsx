import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CURRICULUM_ROADMAP, getAllRoadmapUnits } from '@/curriculum/roadmap';
import { FULL_IMPLEMENTED_UNITS, getLessonUnitBySlugs } from '@/curriculum/units';
import { GLOSSARY_TERMS } from '@/curriculum/glossary';
import { SIMULATOR_REGISTRY } from '@/components/simulators/SimulatorRegistry';
import {
  DEFAULT_BROKEN_CAPSTONE,
  RECOMMENDED_CAPSTONE,
  runCapstoneProductionAudit,
} from '@/lib/capstoneAudit';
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

describe('Phase 4: Full Modules 1–6 (18 Units), Zero Stubs & Capstone Audit', () => {
  beforeEach(() => {
    window.localStorage.clear();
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
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('implements 100% of all 18 units across Modules 1–6 with bilingual completeness and registered simulators', () => {
    const roadmapUnits = getAllRoadmapUnits();
    expect(CURRICULUM_ROADMAP).toHaveLength(6);
    expect(roadmapUnits).toHaveLength(18);
    expect(FULL_IMPLEMENTED_UNITS).toHaveLength(18);

    for (const rUnit of roadmapUnits) {
      const full = getLessonUnitBySlugs(rUnit.moduleSlug, rUnit.slug);
      expect(full, `Missing unit ${rUnit.code}`).not.toBeNull();
      expect(full!.simulatorId).toBe(rUnit.simulatorId);
      expect(SIMULATOR_REGISTRY[full!.simulatorId], `Unregistered simulator ${full!.simulatorId}`).toBeDefined();
      expect(full!.steps).toHaveLength(3);
      expect(full!.missions).toHaveLength(3);
      expect(full!.quiz).toHaveLength(2);

      const entries = collectLocalizedNodes(full, `Unit_${full!.code}`);
      for (const entry of entries) {
        expect((entry.en as string).trim().length, `${entry.path}.en`).toBeGreaterThan(0);
        expect((entry.zh as string).trim().length, `${entry.path}.zh`).toBeGreaterThan(0);
      }

      for (const step of full!.steps) {
        for (const text of [step.body.en, step.body.zh]) {
          const matches = text.matchAll(/\[\[([a-z0-9-]+)(?:\|[^\]]+)?\]\]/gi);
          for (const m of matches) {
            expect(GLOSSARY_TERMS[m[1]], `Missing glossary term ${m[1]} in ${full!.code}`).toBeDefined();
          }
        }
      }
    }
  });

  it('runs deterministic 5-point Capstone Production Audit', () => {
    const broken = runCapstoneProductionAudit(DEFAULT_BROKEN_CAPSTONE);
    expect(broken.allPassed).toBe(false);
    expect(broken.passedCount).toBe(0);
    expect(broken.totalCount).toBe(5);

    const partial = runCapstoneProductionAudit({
      ...DEFAULT_BROKEN_CAPSTONE,
      auth: 'auth_jwt_rls',
      knowledge: 'chunked_rag_vectors',
    });
    expect(partial.allPassed).toBe(false);
    expect(partial.passedCount).toBe(2);

    const clean = runCapstoneProductionAudit(RECOMMENDED_CAPSTONE);
    expect(clean.allPassed).toBe(true);
    expect(clean.passedCount).toBe(5);
  });

  it('plays Free Preview Unit 3.1 (SQL Explorer) progressively', () => {
    const unit31 = getLessonUnitBySlugs('databases-rag', 'sql-tables-keys')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit31} />
      </AppProviders>
    );

    expect(screen.queryByRole('button', { name: /Run JOIN/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /WHERE plan = 'pro'/i }));
    expect(screen.getByText(/1 \/ 3 completed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByRole('button', { name: /Run JOIN users \+ orders/i }));
    expect(screen.getByText(/2 \/ 3 completed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByRole('button', { name: /Insert Order \(user_id: 999\)/i }));
    expect(screen.getByText(/3 \/ 3 completed/i)).toBeInTheDocument();
  });

  it('plays Free Preview Unit 4.1 (MCP Handshake) progressively', () => {
    const unit41 = getLessonUnitBySlugs('mcp-agents', 'mcp-handshake')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit41} />
      </AppProviders>
    );

    expect(screen.queryByRole('button', { name: /1\. Send initialize/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Switch to MCP Standard/i }));
    expect(screen.getByText(/1 \/ 3 completed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByRole('button', { name: /1\. Send initialize/i }));
    expect(screen.getByText(/2 \/ 3 completed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    fireEvent.click(screen.getByRole('button', { name: /2\. Send tools\/list/i }));
    expect(screen.getByText(/3 \/ 3 completed/i)).toBeInTheDocument();
  });

  it('requires login before Unit 3.1 or 4.1 when unauthenticated', () => {
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', 'true');
    authMock.useSession.mockReturnValue({ status: 'unauthenticated', data: null });
    const unit31 = getLessonUnitBySlugs('databases-rag', 'sql-tables-keys')!;
    render(
      <AppProviders>
        <LessonWorkspace unit={unit31} />
      </AppProviders>
    );
    expect(screen.getByText('Sign in to Unlock Unit 3.1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue with Google/i })).toBeInTheDocument();
  });
});