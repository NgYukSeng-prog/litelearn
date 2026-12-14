import crypto from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hashPassword, isOwnerEmail, verifyPassword } from '@/lib/auth/password';
import {
  canAccessUnit,
  getDailyTutorLimit,
  isDevPlanSwitcherEnabled,
  resolveEffectiveTier,
} from '@/lib/entitlements';
import {
  verifyLemonSqueezySignature,
  verifyStripeWebhookSignature,
} from '@/lib/billing/providers';
import {
  computeTotalXp,
  mergeUnitProgressRecord,
} from '@/lib/progress/guestStore';
import { getDb, isDatabaseConfigured } from '@/db';

describe('Phase 2: Auth, Entitlements, Billing Webhooks & Guest Merge', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('hashes and verifies passwords using salted scrypt', () => {
    const hash = hashPassword('StrongPass123!');
    expect(hash).toContain(':');
    expect(verifyPassword('StrongPass123!', hash)).toBe(true);
    expect(verifyPassword('WrongPass123!', hash)).toBe(false);
    expect(verifyPassword('StrongPass123!', 'malformed')).toBe(false);
  });

  it('grants owner_testing tier only to OWNER_EMAILS', () => {
    vi.stubEnv('OWNER_EMAILS', 'founder@litework.dev, admin@litework.dev');
    expect(isOwnerEmail('FOUNDER@litework.dev')).toBe(true);
    expect(isOwnerEmail('learner@example.com')).toBe(false);

    expect(resolveEffectiveTier('free', 'founder@litework.dev')).toBe('owner_testing');
    expect(resolveEffectiveTier('free', 'learner@example.com')).toBe('free');
    expect(resolveEffectiveTier('lifetime', 'learner@example.com')).toBe('lifetime');
    expect(resolveEffectiveTier('pro', 'learner@example.com')).toBe('pro');
  });

  it('enforces 7 free preview units vs 11 paid units and daily tutor caps', () => {
    const freeUnits = ['1.1', '1.2', '1.3', '2.1', '2.2', '3.1', '4.1'];
    const paidUnits = ['2.3', '3.2', '3.3', '4.2', '4.3', '5.1', '5.2', '5.3', '6.1', '6.2', '6.3'];

    for (const code of freeUnits) {
      expect(canAccessUnit(code, 'free'), `free can access ${code}`).toBe(true);
    }
    for (const code of paidUnits) {
      expect(canAccessUnit(code, 'free'), `free blocked on ${code}`).toBe(false);
      expect(canAccessUnit(code, 'lifetime'), `lifetime accesses ${code}`).toBe(true);
      expect(canAccessUnit(code, 'pro'), `pro accesses ${code}`).toBe(true);
    }

    expect(getDailyTutorLimit('free')).toBe(5);
    expect(getDailyTutorLimit('lifetime')).toBe(40);
    expect(getDailyTutorLimit('pro')).toBe(100);
    expect(getDailyTutorLimit('owner_testing')).toBe(250);
  });

  it('disables Dev Plan Switcher strictly in production', () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect(isDevPlanSwitcherEnabled()).toBe(true);
    vi.stubEnv('NODE_ENV', 'production');
    expect(isDevPlanSwitcherEnabled()).toBe(false);
  });

  it('verifies Stripe and Lemon Squeezy HMAC webhook signatures', () => {
    const payload = JSON.stringify({ id: 'evt_123', type: 'checkout.session.completed' });
    const stripeSecret = 'whsec_test_secret';
    const ts = Math.floor(Date.now() / 1000);
    const sigHex = crypto
      .createHmac('sha256', stripeSecret)
      .update(`${ts}.${payload}`)
      .digest('hex');

    expect(verifyStripeWebhookSignature(payload, `t=${ts},v1=${sigHex}`, stripeSecret)).toBe(true);
    expect(verifyStripeWebhookSignature(`${payload}tamper`, `t=${ts},v1=${sigHex}`, stripeSecret)).toBe(false);
    expect(verifyStripeWebhookSignature(payload, `t=${ts - 900},v1=${sigHex}`, stripeSecret)).toBe(false);

    const lsSecret = 'ls_webhook_secret';
    const lsSig = crypto.createHmac('sha256', lsSecret).update(payload).digest('hex');
    expect(verifyLemonSqueezySignature(payload, lsSig, lsSecret)).toBe(true);
    expect(verifyLemonSqueezySignature(`${payload}!`, lsSig, lsSecret)).toBe(false);
  });

  it('merges guest and remote unit progress without losing progress or doubling XP', () => {
    const merged = mergeUnitProgressRecord(
      {
        unitCode: '1.1',
        completedSteps: ['s1', 's2'],
        completedMissions: ['m1'],
        quizPassed: false,
        xpAwarded: 20,
      },
      {
        unitCode: '1.1',
        completedSteps: ['s2', 's3'],
        completedMissions: ['m1', 'm2'],
        quizPassed: true,
        xpAwarded: 40,
        completedAt: '2026-12-14T10:00:00.000Z',
      }
    );

    expect(merged.completedSteps).toEqual(['s1', 's2', 's3']);
    expect(merged.completedMissions).toEqual(['m1', 'm2']);
    expect(merged.quizPassed).toBe(true);
    expect(merged.xpAwarded).toBe(40);
    expect(computeTotalXp([merged])).toBe(40);
  });

  it('boots safely without DATABASE_URL configured', () => {
    vi.stubEnv('DATABASE_URL', '');
    expect(isDatabaseConfigured()).toBe(false);
    expect(getDb()).toBeNull();
  });
});