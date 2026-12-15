export interface CouponResolution {
  valid: boolean;
  normalizedCode: string;
  discountPct: number;
  originalCents: number;
  finalCents: number;
  savingsCents: number;
}

const DEFAULT_COUPONS: Record<string, number> = {
  LAUNCH20: 20,
  EARLY20: 20,
};

function getConfiguredCoupons(): Record<string, number> {
  const raw = process.env.BILLING_COUPONS_JSON?.trim();
  if (!raw) return DEFAULT_COUPONS;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const merged: Record<string, number> = { ...DEFAULT_COUPONS };
    for (const [k, v] of Object.entries(parsed)) {
      const code = k.trim().toUpperCase();
      const pct = Number(v);
      if (code && Number.isFinite(pct) && pct > 0 && pct <= 90) {
        merged[code] = Math.round(pct);
      }
    }
    return merged;
  } catch {
    return DEFAULT_COUPONS;
  }
}

export function resolveCouponDiscount(
  rawCode: unknown,
  baseCents: number
): CouponResolution {
  const normalizedCode =
    typeof rawCode === 'string' ? rawCode.trim().toUpperCase() : '';
  const safeBase = Math.max(0, Math.round(baseCents));

  if (!normalizedCode) {
    return {
      valid: false,
      normalizedCode: '',
      discountPct: 0,
      originalCents: safeBase,
      finalCents: safeBase,
      savingsCents: 0,
    };
  }

  const catalog = getConfiguredCoupons();
  const discountPct = catalog[normalizedCode] ?? 0;
  if (discountPct <= 0) {
    return {
      valid: false,
      normalizedCode,
      discountPct: 0,
      originalCents: safeBase,
      finalCents: safeBase,
      savingsCents: 0,
    };
  }

  const savingsCents = Math.round((safeBase * discountPct) / 100);
  const finalCents = Math.max(0, safeBase - savingsCents);

  return {
    valid: true,
    normalizedCode,
    discountPct,
    originalCents: safeBase,
    finalCents,
    savingsCents,
  };
}