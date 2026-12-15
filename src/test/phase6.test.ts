import React from 'react';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AppProviders } from '@/components/providers/AppProviders';
import { PricingSection } from '@/components/landing/PricingSection';
import { TechWorldMap } from '@/components/landing/TechWorldMap';
import HomePage from '@/app/page';
import AboutPage from '@/app/about/page';
import ContactPage from '@/app/contact/page';
import { AppNavbar } from '@/components/layout/AppNavbar';
import { AppFooter } from '@/components/layout/AppFooter';
import { UI_COPY } from '@/i18n/dictionary';
import { GLOSSARY_TERMS } from '@/curriculum/glossary';
import { FULL_IMPLEMENTED_UNITS } from '@/curriculum/units';
import { TUTOR_DAILY_LIMITS, isDevPlanSwitcherEnabled } from '@/lib/entitlements';
import { resolveCouponDiscount } from '@/lib/billing/coupons';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  isDatabaseConfigured: vi.fn(),
  ensureSchema: vi.fn(),
  getDb: vi.fn(),
}));

vi.mock('@/auth', () => ({
  auth: mocks.auth,
  signOut: vi.fn(),
}));

vi.mock('@/db', () => ({
  isDatabaseConfigured: mocks.isDatabaseConfigured,
  ensureSchema: mocks.ensureSchema,
  getDb: mocks.getDb,
}));

import { POST as checkoutPost } from '@/lib/billing/checkoutHandler';
import { POST as stripeWebhookPost } from '@/lib/billing/stripeWebhookHandler';
import { POST as lemonWebhookPost } from '@/lib/billing/lemonWebhookHandler';
import { POST as devPlanPost } from '@/lib/billing/devPlanHandler';
import { GET as healthGet } from '@/lib/health/healthHandler';

const ROOT_DIR = path.resolve(__dirname, '../..');

function walkFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, acc);
    } else if (/\.(ts|tsx|css|mjs)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

function collectLocalizedNodes(
  node: unknown,
  nodePath = 'root',
  out: Array<{ path: string; en: unknown; zh: unknown }> = []
) {
  if (!node || typeof node !== 'object') return out;
  if ('en' in node && 'zh' in node) {
    const obj = node as { en: unknown; zh: unknown };
    out.push({ path: nodePath, en: obj.en, zh: obj.zh });
    return out;
  }
  if (Array.isArray(node)) {
    node.forEach((item, idx) =>
      collectLocalizedNodes(item, `${nodePath}[${idx}]`, out)
    );
    return out;
  }
  for (const [k, v] of Object.entries(node)) {
    collectLocalizedNodes(v, `${nodePath}.${k}`, out);
  }
  return out;
}

describe('Phase 6: Billing Polish, Security Audit, Health & Launch QA', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    mocks.isDatabaseConfigured.mockReturnValue(false);
    mocks.ensureSchema.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('passes secret hygiene scan across src/ and .env.example', () => {
    const envExample = fs.readFileSync(path.join(ROOT_DIR, '.env.example'), 'utf8');
    expect(envExample).not.toMatch(/NEXT_PUBLIC_.*(KEY|SECRET|DATABASE_URL|OWNER)/i);

    const files = walkFiles(path.join(ROOT_DIR, 'src'));
    const secretProcessEnvPattern =
      /process\.env\.(GEMINI_API_KEY|DATABASE_URL|AUTH_SECRET|AUTH_GOOGLE_SECRET|STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET|LEMON_SQUEEZY_API_KEY|LEMON_SQUEEZY_WEBHOOK_SECRET|OWNER_EMAILS)/;
    const forbiddenRuntimePublicEnvPattern =
      /process\.env\.NEXT_PUBLIC_(GEMINI_API_KEY|DATABASE_URL|AUTH_SECRET|AUTH_GOOGLE_SECRET|STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET|LEMON_SQUEEZY_API_KEY|LEMON_SQUEEZY_WEBHOOK_SECRET|OWNER_EMAILS)/;
    const forbiddenPublicNamePattern =
      /NEXT_PUBLIC_(GEMINI_API_KEY|DATABASE_URL|AUTH_SECRET|AUTH_GOOGLE_SECRET|STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET|LEMON_SQUEEZY_API_KEY|LEMON_SQUEEZY_WEBHOOK_SECRET|OWNER_EMAILS)/;

    for (const file of files) {
      const normalized = file.replace(/\\/g, '/');
      const content = fs.readFileSync(file, 'utf8');
      // Module 5.3 SecretAuditSim displays simulated NEXT_PUBLIC_ leak snippets for teaching
      if (
        !normalized.endsWith('/SecretAuditSim.tsx') &&
        !normalized.includes('/src/test/')
      ) {
        expect(
          forbiddenRuntimePublicEnvPattern.test(content),
          `Forbidden runtime process.env.NEXT_PUBLIC_ secret read in ${file}`
        ).toBe(false);
      }
      if (
        !normalized.endsWith('/SecretAuditSim.tsx') &&
        !normalized.endsWith('/curriculum/module5.ts') &&
        !normalized.includes('/src/test/')
      ) {
        expect(
          forbiddenPublicNamePattern.test(content),
          `Forbidden NEXT_PUBLIC_ secret reference in ${file}`
        ).toBe(false);
      }

      const trimmed = content.trimStart();
      const isClientFile =
        trimmed.startsWith("'use client'") || trimmed.startsWith('"use client"');
      if (isClientFile) {
        expect(
          secretProcessEnvPattern.test(content),
          `Client component reads server secret env in ${file}`
        ).toBe(false);
      }
    }
  });

  it('verifies every protected API route scopes queries by Auth.js session.user.id and blocks dev plan in prod', async () => {
    const protectedFiles = [
      'src/app/api/progress/route.ts',
      'src/app/api/progress/merge/route.ts',
      'src/app/api/preferences/route.ts',
      'src/lib/account/accountHandler.ts',
      'src/lib/tutor/tutorHandler.ts',
    ];

    for (const rel of protectedFiles) {
      const source = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      expect(source, `${rel} must call auth()`).toContain('await auth()');
      expect(source, `${rel} must scope by session.user.id`).toContain(
        'session.user.id'
      );
    }

    vi.stubEnv('NODE_ENV', 'production');
    expect(isDevPlanSwitcherEnabled()).toBe(false);
    const res403 = await devPlanPost(
      new Request('http://localhost/api/dev/plan', {
        method: 'POST',
        body: JSON.stringify({ planTier: 'pro' }),
      })
    );
    expect(res403.status).toBe(403);
  });

  it('serves /api/health idempotently in guest_only and neondb modes without leaking secrets', async () => {
    mocks.isDatabaseConfigured.mockReturnValue(false);
    vi.stubEnv('GEMINI_API_KEY', '');
    const guestRes = await healthGet();
    expect(guestRes.status).toBe(200);
    const guestJson = (await guestRes.json()) as Record<string, unknown>;
    expect(guestJson).toEqual({
      ok: true,
      database: 'guest_only',
      geminiConfigured: false,
      googleAuthConfigured: false,
    });

    mocks.isDatabaseConfigured.mockReturnValue(true);
    mocks.ensureSchema.mockResolvedValueOnce(true);
    vi.stubEnv('DATABASE_URL', 'postgresql://user:supersecret@ep-host.neon.tech/db');
    vi.stubEnv('GEMINI_API_KEY', 'AIzaSuperSecret');
    vi.stubEnv('AUTH_GOOGLE_ID', 'gid');
    vi.stubEnv('AUTH_GOOGLE_SECRET', 'gsecret');

    const dbRes = await healthGet();
    expect(dbRes.status).toBe(200);
    const dbJson = (await dbRes.json()) as Record<string, unknown>;
    expect(dbJson).toEqual({
      ok: true,
      database: 'neondb',
      geminiConfigured: true,
      googleAuthConfigured: true,
    });

    const serialized = JSON.stringify(dbJson);
    expect(serialized).not.toContain('supersecret');
    expect(serialized).not.toContain('AIzaSuperSecret');
    expect(serialized).not.toContain('gsecret');
  });

  it('calculates promo coupons, handles pre-billing fallback, and keeps webhooks idempotent', async () => {
    const discount = resolveCouponDiscount(' launch20 ', 4900);
    expect(discount.valid).toBe(true);
    expect(discount.normalizedCode).toBe('LAUNCH20');
    expect(discount.discountPct).toBe(20);
    expect(discount.finalCents).toBe(3920);
    expect(discount.savingsCents).toBe(980);

    const invalid = resolveCouponDiscount('NOTREAL', 1200);
    expect(invalid.valid).toBe(false);
    expect(invalid.finalCents).toBe(1200);

    // Unauthenticated checkout -> 401
    mocks.auth.mockResolvedValueOnce(null);
    const unauth = await checkoutPost(
      new Request('http://localhost/api/billing/checkout', {
        method: 'POST',
        body: JSON.stringify({ planTier: 'lifetime' }),
      })
    );
    expect(unauth.status).toBe(401);

    // Signed in without billing keys -> 503 pre-billing notice
    mocks.auth.mockResolvedValue({
      user: { id: 'u1', email: 'buyer@example.com' },
    });
    vi.stubEnv('STRIPE_SECRET_KEY', '');
    vi.stubEnv('LEMON_SQUEEZY_API_KEY', '');
    const preBillingRes = await checkoutPost(
      new Request('http://localhost/api/billing/checkout', {
        method: 'POST',
        body: JSON.stringify({ planTier: 'lifetime', couponCode: 'LAUNCH20' }),
      })
    );
    expect(preBillingRes.status).toBe(503);
    const preBillingJson = (await preBillingRes.json()) as { code: string; error: string };
    expect(preBillingJson.code).toBe('PAYMENTS_NOT_CONFIGURED');
    expect(preBillingJson.error).toContain('group.litework@gmail.com');

    // Invalid Stripe webhook signature -> 400
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec_test_123');
    const badStripe = await stripeWebhookPost(
      new Request('http://localhost/api/webhooks/stripe', {
        method: 'POST',
        headers: { 'stripe-signature': 't=1,v1=deadbeef' },
        body: '{}',
      })
    );
    expect(badStripe.status).toBe(400);

    // Duplicate provider_order_id webhook -> 200 idempotent no-op (applied: false)
    const returningMock = vi.fn().mockResolvedValue([]);
    const onConflictMock = vi.fn().mockReturnValue({ returning: returningMock });
    const valuesMock = vi.fn().mockReturnValue({ onConflictDoNothing: onConflictMock });
    const updateMock = vi.fn();
    mocks.getDb.mockReturnValue({
      insert: vi.fn().mockReturnValue({ values: valuesMock }),
      update: updateMock,
    });

    const rawStripeBody = JSON.stringify({
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_dup_order_1',
          amount_total: 3920,
          currency: 'usd',
          metadata: { userId: 'u1', planTier: 'lifetime' },
        },
      },
    });
    const ts = Math.floor(Date.now() / 1000);
    const stripeSig = crypto
      .createHmac('sha256', 'whsec_test_123')
      .update(`${ts}.${rawStripeBody}`)
      .digest('hex');

    const dupStripeRes = await stripeWebhookPost(
      new Request('http://localhost/api/webhooks/stripe', {
        method: 'POST',
        headers: { 'stripe-signature': `t=${ts},v1=${stripeSig}` },
        body: rawStripeBody,
      })
    );
    expect(dupStripeRes.status).toBe(200);
    expect(await dupStripeRes.json()).toEqual({ received: true, applied: false });
    expect(updateMock).not.toHaveBeenCalled();

    // Lemon Squeezy duplicate order webhook -> 200 idempotent no-op
    vi.stubEnv('LEMON_SQUEEZY_WEBHOOK_SECRET', 'ls_secret_123');
    const rawLemonBody = JSON.stringify({
      meta: {
        event_name: 'order_created',
        custom_data: { user_id: 'u1', plan_tier: 'pro' },
      },
      data: {
        id: 'ls_dup_99',
        attributes: { total: 960, currency: 'USD' },
      },
    });
    const lemonSig = crypto
      .createHmac('sha256', 'ls_secret_123')
      .update(rawLemonBody)
      .digest('hex');

    const dupLemonRes = await lemonWebhookPost(
      new Request('http://localhost/api/webhooks/lemon-squeezy', {
        method: 'POST',
        headers: { 'x-signature': lemonSig },
        body: rawLemonBody,
      })
    );
    expect(dupLemonRes.status).toBe(200);
    expect(await dupLemonRes.json()).toEqual({ received: true, applied: false });
  });

  it('maintains 100% bilingual en/zh coverage, quota sync, and responsive/theme guardrails', () => {
    const uiNodes = collectLocalizedNodes(UI_COPY, 'UI_COPY');
    const glossaryNodes = collectLocalizedNodes(GLOSSARY_TERMS, 'GLOSSARY_TERMS');
    const unitNodes = collectLocalizedNodes(FULL_IMPLEMENTED_UNITS, 'UNITS');

    expect(FULL_IMPLEMENTED_UNITS).toHaveLength(18);
    for (const node of [...uiNodes, ...glossaryNodes, ...unitNodes]) {
      expect(typeof node.en, node.path).toBe('string');
      expect(typeof node.zh, node.path).toBe('string');
      expect((node.en as string).trim().length, `${node.path}.en`).toBeGreaterThan(0);
      expect((node.zh as string).trim().length, `${node.path}.zh`).toBeGreaterThan(0);
    }

    const pricingCopy = JSON.stringify(UI_COPY.pricing.tiers);
    expect(pricingCopy).toContain(`${TUTOR_DAILY_LIMITS.free}`);
    expect(pricingCopy).toContain(`${TUTOR_DAILY_LIMITS.lifetime}`);
    expect(pricingCopy).toContain(`${TUTOR_DAILY_LIMITS.pro}`);

    const layout = fs.readFileSync(
      path.join(ROOT_DIR, 'src/app/layout.tsx'),
      'utf8'
    );
    expect(layout).toContain("viewportFit: 'cover'");

    const css = fs.readFileSync(
      path.join(ROOT_DIR, 'src/app/globals.css'),
      'utf8'
    );
    expect(css).toContain('font-size: 16px');
    expect(css).toContain('--canvas: #FAF7F2');
    expect(css).toContain('--canvas: #0B1120');
  });

  it('renders PricingSection with LAUNCH20 promo discount and graceful pre-billing modal', () => {
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', 'true');
    render(
      React.createElement(
        AppProviders,
        null,
        React.createElement(PricingSection)
      )
    );

    const input = screen.getByPlaceholderText('LAUNCH20');
    fireEvent.change(input, { target: { value: 'launch20' } });
    fireEvent.click(screen.getByText('Apply'));

    expect(screen.getByText(/LAUNCH20 applied \(20% off\)/)).toBeTruthy();
    expect(screen.getByText('$39.20')).toBeTruthy();
    expect(screen.getByText('$9.60')).toBeTruthy();

    fireEvent.click(screen.getByText(UI_COPY.pricing.tiers[1].cta.en));
    expect(screen.getByText('Payments opening soon')).toBeTruthy();
    expect(screen.getByText('group.litework@gmail.com')).toBeTruthy();
  });

  it('opens LoginRequiredModal on TechWorldMap beyond Unit 1.1 and locks fixed Settings grid width', () => {
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', 'true');
    const settingsSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/app/settings/page.tsx'),
      'utf8'
    );
    expect(settingsSrc).toContain('max-w-5xl');
    expect(settingsSrc).toContain('md:grid-cols-[240px_minmax(0,1fr)]');

    render(
      React.createElement(
        AppProviders,
        null,
        React.createElement(TechWorldMap)
      )
    );

    const unit12Buttons = screen.getAllByText('Temperature & Hallucinations');
    fireEvent.click(unit12Buttons[0]);
    expect(screen.getByText('Sign in to Continue to Unit 1.2')).toBeTruthy();
    expect(screen.getByText('Continue with Google')).toBeTruthy();
  });

  it('streamlines HomePage without Pricing/FAQ, moves FAQ to AboutPage, and renders ContactPage & Navbar/Footer updates', () => {
    vi.stubEnv('NEXT_PUBLIC_STATIC_PREVIEW', 'true');

    // 1. Streamlined Homepage: Hero + Map + CTA, NO Pricing / FAQ
    const homeView = render(
      React.createElement(AppProviders, null, React.createElement(HomePage))
    );
    expect(screen.getAllByText('Start Unit 1.1 Free →').length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText('SIMPLE, TRANSPARENT PRICING')).toBeNull();
    expect(screen.queryByText('FREQUENT QUESTIONS')).toBeNull();
    homeView.unmount();

    // 2. AboutPage includes FAQ
    const aboutView = render(
      React.createElement(AppProviders, null, React.createElement(AboutPage))
    );
    expect(screen.getByText('FREQUENT QUESTIONS')).toBeTruthy();
    aboutView.unmount();

    // 3. ContactPage works in EN & creates ready-to-send draft
    const contactView = render(
      React.createElement(AppProviders, null, React.createElement(ContactPage))
    );
    expect(screen.getByText('Contact Us')).toBeTruthy();
    expect(screen.getByText('group.litework@gmail.com')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Your Name'), { target: { value: 'Ben' } });
    fireEvent.change(screen.getByLabelText('Your Email'), { target: { value: 'ben@example.com' } });
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Testing inquiry form.' } });
    fireEvent.click(screen.getByRole('button', { name: /Prepare Message/i }));
    expect(screen.getByText('Your message draft is ready!')).toBeTruthy();
    contactView.unmount();

    // 4. Navbar omits Sign Out icon and includes Contact Us; Footer includes LiteWork & LiteSpend
    const navFooterView = render(
      React.createElement(
        AppProviders,
        null,
        React.createElement(
          React.Fragment,
          null,
          React.createElement(AppNavbar),
          React.createElement(AppFooter)
        )
      )
    );
    expect(screen.queryByLabelText('Sign Out')).toBeNull();
    expect(screen.queryByLabelText('退出')).toBeNull();
    expect(screen.getAllByText('Contact Us').length).toBeGreaterThanOrEqual(2);
    const liteSpendLink = screen.getByRole('link', { name: /LiteSpend/i });
    expect(liteSpendLink.getAttribute('href')).toBe('https://ngyukseng-prog.github.io/litespend/');
    expect(liteSpendLink.getAttribute('target')).toBe('_blank');
    navFooterView.unmount();
  });
});