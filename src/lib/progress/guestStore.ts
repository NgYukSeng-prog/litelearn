export const GUEST_PROGRESS_STORAGE_KEY = 'litelearn_guest_progress';

export interface UnitProgressRecord {
  unitCode: string;
  completedSteps: string[];
  completedMissions: string[];
  quizPassed: boolean;
  xpAwarded: number;
  completedAt?: string | null;
}

export interface GuestProgressSnapshot {
  units: Record<string, UnitProgressRecord>;
  lastVisitedUnit?: string | null;
  updatedAt: string;
}

export function createEmptyGuestProgress(): GuestProgressSnapshot {
  return {
    units: {},
    lastVisitedUnit: null,
    updatedAt: new Date(0).toISOString(),
  };
}

function uniqueSorted(items: string[]): string[] {
  return Array.from(new Set(items.filter(Boolean))).sort();
}

export function mergeUnitProgressRecord(
  local: UnitProgressRecord,
  remote?: UnitProgressRecord | null
): UnitProgressRecord {
  if (!remote) {
    return {
      unitCode: local.unitCode,
      completedSteps: uniqueSorted(local.completedSteps),
      completedMissions: uniqueSorted(local.completedMissions),
      quizPassed: Boolean(local.quizPassed),
      xpAwarded: Math.max(0, local.xpAwarded),
      completedAt: local.completedAt ?? null,
    };
  }

  return {
    unitCode: local.unitCode,
    completedSteps: uniqueSorted([
      ...local.completedSteps,
      ...remote.completedSteps,
    ]),
    completedMissions: uniqueSorted([
      ...local.completedMissions,
      ...remote.completedMissions,
    ]),
    quizPassed: Boolean(local.quizPassed || remote.quizPassed),
    xpAwarded: Math.max(local.xpAwarded, remote.xpAwarded, 0),
    completedAt: remote.completedAt ?? local.completedAt ?? null,
  };
}

export function computeTotalXp(
  units: Record<string, UnitProgressRecord> | UnitProgressRecord[]
): number {
  const list = Array.isArray(units) ? units : Object.values(units);
  return list.reduce((sum, item) => sum + Math.max(0, item.xpAwarded), 0);
}

export function readGuestProgress(): GuestProgressSnapshot {
  if (typeof window === 'undefined') return createEmptyGuestProgress();
  try {
    const raw = window.localStorage.getItem(GUEST_PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyGuestProgress();
    const parsed = JSON.parse(raw) as Partial<GuestProgressSnapshot>;
    return {
      units: parsed.units ?? {},
      lastVisitedUnit: parsed.lastVisitedUnit ?? null,
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return createEmptyGuestProgress();
  }
}

export function writeGuestProgress(snapshot: GuestProgressSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      GUEST_PROGRESS_STORAGE_KEY,
      JSON.stringify(snapshot)
    );
  } catch {
    // Ignore storage write errors
  }
}

export function clearGuestProgress(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_PROGRESS_STORAGE_KEY);
  } catch {
    // Ignore storage clear errors
  }
}