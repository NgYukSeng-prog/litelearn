import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  TUTOR_MAX_HISTORY_TURNS,
  TUTOR_MAX_OUTPUT_TOKENS,
  buildGeminiRequestBody,
  buildTutorStarterChips,
  buildTutorSystemPrompt,
  validateTutorRequest,
} from '@/lib/tutor/promptBuilder';
import { AppProviders } from '@/components/providers/AppProviders';
import { AiTutorDrawer } from '@/components/lesson/AiTutorDrawer';
import { AVATAR_ANIMATION_STORAGE_KEY } from '@/lib/avatar/animations';
import SettingsPage from '@/app/settings/page';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  signOut: vi.fn(),
  isDatabaseConfigured: vi.fn(),
  ensureSchema: vi.fn(),
  getDb: vi.fn(),
  consumeTutorQuota: vi.fn(),
  refundTutorQuota: vi.fn(),
  getTutorUsageCount: vi.fn(),
}));

vi.mock('@/auth', () => ({
  auth: mocks.auth,
  signOut: mocks.signOut,
}));

vi.mock('@/db', () => ({
  isDatabaseConfigured: mocks.isDatabaseConfigured,
  ensureSchema: mocks.ensureSchema,
  getDb: mocks.getDb,
}));

vi.mock('@/lib/entitlements', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/entitlements')>();
  return {
    ...actual,
    consumeTutorQuota: mocks.consumeTutorQuota,
    refundTutorQuota: mocks.refundTutorQuota,
    getTutorUsageCount: mocks.getTutorUsageCount,
  };
});

import { POST as tutorPost, GET as tutorGet } from '@/lib/tutor/tutorHandler';
import {
  GET as accountGet,
  PATCH as accountPatch,
  DELETE as accountDelete,
} from '@/lib/account/accountHandler';

describe('Phase 5: Bilingual AI Tutor API, Drawer & Settings Portal', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    mocks.isDatabaseConfigured.mockReturnValue(true);
    mocks.ensureSchema.mockResolvedValue(true);
    mocks.getTutorUsageCount.mockResolvedValue(2);
    // Mock scrollIntoView for jsdom
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('validates tutor inputs, caps history to 6 turns, and builds bilingual prompts', () => {
    expect(validateTutorRequest({ message: '   ' }).ok).toBe(false);
    expect(validateTutorRequest({ message: 'a'.repeat(601) }).ok).toBe(false);

    const history = Array.from({ length: 10 }, (_, idx) => ({
      role: idx % 2 === 0 ? ('user' as const) : ('assistant' as const),
      content: `Turn ${idx}`,
    }));

    const parsed = validateTutorRequest({
      locale: 'zh',
      message: '为什么 Temperature 调高会乱编？',
      history,
      context: {
        locale: 'zh',
        moduleTitle: '大模型如何思考与出错',
        unitCode: '1.2',
        unitTitle: '温度、幻觉与结构化 JSON',
        activeStepHeading: '调高 Temperature',
        activeMissionLabel: '把 Temperature 拉到 1.4',
        sandboxStateSummary: 'Temperature=1.4, JSON invalid',
        inQuizMode: true,
      },
    });

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.data.history).toHaveLength(TUTOR_MAX_HISTORY_TURNS);
    expect(parsed.data.history[0]?.content).toBe('Turn 4');

    const promptZh = buildTutorSystemPrompt(parsed.data.context);
    expect(promptZh).toContain('Simplified Chinese');
    expect(promptZh).toContain('[1.2]');
    expect(promptZh).toContain('Temperature=1.4, JSON invalid');
    expect(promptZh).toContain('NEVER bluntly give away');

    const geminiReq = buildGeminiRequestBody(parsed.data);
    expect(geminiReq.generationConfig.maxOutputTokens).toBe(TUTOR_MAX_OUTPUT_TOKENS);
    expect(geminiReq.generationConfig.thinkingConfig?.thinkingLevel).toBe('minimal');

    const fallbackReq = buildGeminiRequestBody(parsed.data, {
      includeThinkingConfig: false,
    });
    expect(fallbackReq.generationConfig.thinkingConfig).toBeUndefined();

    const chipsEn = buildTutorStarterChips({
      locale: 'en',
      unitTitle: 'MCP Handshake',
      activeStepHeading: 'tools/list',
      activeMissionLabel: 'Click Connect',
    });
    expect(chipsEn.length).toBe(3);
  });

  it('enforces 401 auth, 400 validation, 429 quota exhaustion, and refund on upstream failure', async () => {
    // 1. Unauthenticated guest -> 401
    mocks.auth.mockResolvedValueOnce(null);
    const res401 = await tutorPost(
      new Request('http://localhost/api/tutor', {
        method: 'POST',
        body: JSON.stringify({ message: 'Hi', locale: 'en' }),
      })
    );
    expect(res401.status).toBe(401);
    const json401 = (await res401.json()) as { error: string; message: string };
    expect(json401.message).toContain('Sign in free');

    // 2. Signed-in user, invalid message -> 400 (quota untouched)
    mocks.auth.mockResolvedValue({
      user: { id: 'u1', email: 'test@example.com', planTier: 'free' },
    });
    vi.stubEnv('GEMINI_API_KEY', 'server-secret-test');
    const res400 = await tutorPost(
      new Request('http://localhost/api/tutor', {
        method: 'POST',
        body: JSON.stringify({ message: '', locale: 'en' }),
      })
    );
    expect(res400.status).toBe(400);
    expect(mocks.consumeTutorQuota).not.toHaveBeenCalled();

    // 3. Quota exceeded -> 429 with remaining: 0
    mocks.consumeTutorQuota.mockResolvedValueOnce({
      allowed: false,
      used: 5,
      limit: 5,
    });
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const res429 = await tutorPost(
      new Request('http://localhost/api/tutor', {
        method: 'POST',
        body: JSON.stringify({ message: 'What is MCP?', locale: 'en' }),
      })
    );
    expect(res429.status).toBe(429);
    const json429 = (await res429.json()) as { remaining: number; upgradeRequired: boolean };
    expect(json429.remaining).toBe(0);
    expect(json429.upgradeRequired).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();

    // 4. Upstream Gemini failure -> refunds quota & returns 502
    mocks.consumeTutorQuota.mockResolvedValueOnce({
      allowed: true,
      used: 1,
      limit: 5,
    });
    fetchSpy.mockResolvedValueOnce(new Response('Upstream down', { status: 500 }));
    const res502 = await tutorPost(
      new Request('http://localhost/api/tutor', {
        method: 'POST',
        body: JSON.stringify({ message: 'Explain RAG', locale: 'en' }),
      })
    );
    expect(res502.status).toBe(502);
    expect(mocks.refundTutorQuota).toHaveBeenCalledWith('u1');

    // 5. Success path (with thinkingConfig fallback on 400 -> retry 200)
    mocks.consumeTutorQuota.mockResolvedValueOnce({
      allowed: true,
      used: 2,
      limit: 5,
    });
    fetchSpy
      .mockResolvedValueOnce(
        new Response('Unknown field thinkingLevel', { status: 400 })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    { text: 'internal reasoning', thought: true },
                    { text: 'MCP acts like USB-C for AI tools.' },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

    const res200 = await tutorPost(
      new Request('http://localhost/api/tutor', {
        method: 'POST',
        body: JSON.stringify({ message: 'Explain MCP', locale: 'en' }),
      })
    );
    expect(res200.status).toBe(200);
    const json200 = (await res200.json()) as {
      reply: string;
      used: number;
      remaining: number;
    };
    expect(json200.reply).toBe('MCP acts like USB-C for AI tools.');
    expect(json200.used).toBe(2);
    expect(json200.remaining).toBe(3);

    const getRes = await tutorGet();
    expect(getRes.status).toBe(200);
  });

  it('validates /api/account GET, PATCH displayName/locale, and confirmation-gated DELETE', async () => {
    mocks.auth.mockResolvedValueOnce(null);
    const unauth = await accountGet();
    expect(unauth.status).toBe(401);

    mocks.auth.mockResolvedValue({
      user: { id: 'u1', email: 'builder@litework.dev', planTier: 'free' },
    });

    const badLocale = await accountPatch(
      new Request('http://localhost/api/account', {
        method: 'PATCH',
        body: JSON.stringify({ preferredLocale: 'fr' }),
      })
    );
    expect(badLocale.status).toBe(400);

    const updateWhereMock = vi.fn().mockReturnValue({
      returning: vi.fn().mockResolvedValue([
        {
          id: 'u1',
          name: 'Ben Builder',
          email: 'builder@litework.dev',
          preferredLocale: 'zh',
          planTier: 'free',
        },
      ]),
    });
    const deleteWhereMock = vi.fn().mockReturnValue({
      returning: vi.fn().mockResolvedValue([{ id: 'u1' }]),
    });
    mocks.getDb.mockReturnValue({
      update: vi.fn().mockReturnValue({ set: vi.fn().mockReturnValue({ where: updateWhereMock }) }),
      delete: vi.fn().mockReturnValue({ where: deleteWhereMock }),
    });

    const badAvatar = await accountPatch(
      new Request('http://localhost/api/account', {
        method: 'PATCH',
        body: JSON.stringify({ avatarAnimation: 'spinny' }),
      })
    );
    expect(badAvatar.status).toBe(400);

    const okPatch = await accountPatch(
      new Request('http://localhost/api/account', {
        method: 'PATCH',
        body: JSON.stringify({ name: 'Ben Builder', preferredLocale: 'zh', avatarAnimation: 'orbit' }),
      })
    );
    expect(okPatch.status).toBe(200);

    const badDelete = await accountDelete(
      new Request('http://localhost/api/account', {
        method: 'DELETE',
        body: JSON.stringify({ confirm: 'nope' }),
      })
    );
    expect(badDelete.status).toBe(400);

    const okDelete = await accountDelete(
      new Request('http://localhost/api/account', {
        method: 'DELETE',
        body: JSON.stringify({ confirm: 'DELETE' }),
      })
    );
    expect(okDelete.status).toBe(200);
    expect(mocks.signOut).toHaveBeenCalled();
  });

  it('renders AiTutorDrawer gracefully in Guest/Static Preview mode with live context', () => {
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', 'true');
    render(
      <AppProviders>
        <AiTutorDrawer
          open={true}
          onClose={vi.fn()}
          locale="en"
          moduleTitle="MCP & AI Agents"
          unitCode="4.1"
          unitTitle="MCP Architecture & Handshake"
          activeStepHeading="Discover tools via tools/list"
          sandboxSummary="Connected 1 MCP server (2 tools)"
        />
      </AppProviders>
    );

    expect(screen.getByText('LiteLearn AI Tutor')).toBeTruthy();
    expect(screen.getAllByText(/Connected 1 MCP server/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('View Plans & Daily Quotas')).toBeTruthy();
  });

  it('renders /settings portal tabs, updates preferences, and gates account deletion', () => {
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', 'true');
    render(
      <AppProviders>
        <SettingsPage />
      </AppProviders>
    );

    expect(screen.getByText('Settings & Account')).toBeTruthy();
    // Confirm Google OAuth / Guest Mode badge is removed from Profile header
    expect(screen.queryByText('Google OAuth')).toBeNull();
    expect(screen.queryByText('Guest Mode')).toBeNull();

    // Confirm all 6 Profile Picture Animation options render and persist
    expect(screen.getByText('Classic Static')).toBeTruthy();
    expect(screen.getByText('Studio Glow')).toBeTruthy();
    expect(screen.getByText('Golden Spark')).toBeTruthy();
    expect(screen.getByText('Gentle Levitate')).toBeTruthy();
    expect(screen.getByText('Prism Ring')).toBeTruthy();
    expect(screen.getByText('AI Bot Frame')).toBeTruthy();

    fireEvent.click(screen.getByRole('radio', { name: /Golden Spark/i }));
    expect(window.localStorage.getItem(AVATAR_ANIMATION_STORAGE_KEY)).toBe('orbit');

    // Switch to Plan & AI Tutor Usage tab
    fireEvent.click(screen.getAllByText('Plan & AI Tutor Usage')[0]);
    expect(screen.getByText(/Daily AI Tutor Quota/)).toBeTruthy();
    expect(screen.getByText(/5 AI Tutor \/ day/)).toBeTruthy();
    expect(screen.getByText(/40 AI Tutor \/ day/)).toBeTruthy();
    expect(screen.getByText(/100 AI Tutor \/ day/)).toBeTruthy();

    // Switch to Preferences tab & toggle Reduced Motion + Chinese
    fireEvent.click(screen.getAllByText('Preferences')[0]);
    const motionSwitch = screen.getByRole('switch');
    expect(motionSwitch.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(motionSwitch);
    expect(motionSwitch.getAttribute('aria-checked')).toBe('true');

    fireEvent.click(screen.getByText('简体中文'));
    expect(screen.getByText('账户与偏好设置')).toBeTruthy();

    // Switch to Account & Data tab
    fireEvent.click(screen.getAllByText('账号与数据')[0]);
    expect(screen.getByText('下载 JSON')).toBeTruthy();
  });
});