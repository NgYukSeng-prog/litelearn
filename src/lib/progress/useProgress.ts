'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuthState } from '@/components/providers/AuthStateContext';
import { getAllRoadmapUnits } from '@/curriculum/roadmap';
import {
  canAccessUnit,
  isDevPlanSwitcherEnabled,
  normalizePlanTier,
  type EffectiveTier,
  type PlanTier,
} from '@/lib/entitlements';
import {
  computeTotalXp,
  createEmptyGuestProgress,
  mergeUnitProgressRecord,
  readGuestProgress,
  writeGuestProgress,
  type GuestProgressSnapshot,
  type UnitProgressRecord,
} from './guestStore';

const DEV_TIER_STORAGE_KEY = 'litelearn_dev_tier';

export function useProgress() {
  const { status, user, isStaticPreview } = useAuthState();
  const [snapshot, setSnapshot] = useState<GuestProgressSnapshot>(
    createEmptyGuestProgress
  );
  const [devTierOverride, setDevTierOverride] = useState<PlanTier | null>(null);
  const [loaded, setLoaded] = useState(false);

  const devAllowed = isDevPlanSwitcherEnabled();

  useEffect(() => {
    const guest = readGuestProgress();
    setSnapshot(guest);
    if (devAllowed) {
      try {
        const savedTier = window.localStorage.getItem(DEV_TIER_STORAGE_KEY);
        if (savedTier === 'free' || savedTier === 'lifetime' || savedTier === 'pro') {
          setDevTierOverride(savedTier);
        }
      } catch {
        // ignore
      }
    }
    setLoaded(true);
  }, [devAllowed]);

  // Load remote progress when signed in
  useEffect(() => {
    if (status !== 'authenticated' || !user?.id || isStaticPreview) return;
    let cancelled = false;

    fetch('/api/progress')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            units?: UnitProgressRecord[];
          } | null
        ) => {
          if (cancelled || !data?.units) return;
          setSnapshot((prev) => {
            const nextUnits: Record<string, UnitProgressRecord> = {
              ...prev.units,
            };
            for (const remote of data.units!) {
              const local = nextUnits[remote.unitCode];
              nextUnits[remote.unitCode] = local
                ? mergeUnitProgressRecord(local, remote)
                : remote;
            }
            const next: GuestProgressSnapshot = {
              ...prev,
              units: nextUnits,
              updatedAt: new Date().toISOString(),
            };
            writeGuestProgress(next);
            return next;
          });
        }
      )
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [status, user?.id, isStaticPreview]);

  const isAuthenticated = (status === 'authenticated' && !isStaticPreview) || (devAllowed && devTierOverride !== null);

  const effectiveTier: EffectiveTier = useMemo(() => {
    if (devAllowed && devTierOverride) return devTierOverride;
    if (status === 'authenticated' && user) return user.effectiveTier;
    return 'free';
  }, [devAllowed, devTierOverride, status, user]);

  const setDevPlanTier = useCallback(
    async (tier: PlanTier) => {
      if (!devAllowed) return;
      setDevTierOverride(tier);
      try {
        window.localStorage.setItem(DEV_TIER_STORAGE_KEY, tier);
      } catch {
        // ignore
      }
      if (status === 'authenticated' && !isStaticPreview) {
        await fetch('/api/dev/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planTier: tier }),
        }).catch(() => {});
      }
    },
    [devAllowed, status, isStaticPreview]
  );

  const saveUnitProgress = useCallback(
    (incoming: UnitProgressRecord, markLastVisited = true) => {
      let mergedRecord: UnitProgressRecord = incoming;
      setSnapshot((prev) => {
        const existing = prev.units[incoming.unitCode];
        mergedRecord = mergeUnitProgressRecord(incoming, existing);
        const next: GuestProgressSnapshot = {
          units: {
            ...prev.units,
            [incoming.unitCode]: mergedRecord,
          },
          lastVisitedUnit: markLastVisited
            ? incoming.unitCode
            : prev.lastVisitedUnit ?? incoming.unitCode,
          updatedAt: new Date().toISOString(),
        };
        writeGuestProgress(next);
        return next;
      });

      if (status === 'authenticated' && !isStaticPreview) {
        fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mergedRecord),
        }).catch(() => {});
      }
    },
    [status, isStaticPreview]
  );

  const allRoadmapUnits = useMemo(() => getAllRoadmapUnits(), []);

  const completedUnitCodes = useMemo(() => {
    return Object.values(snapshot.units)
      .filter((u) => u.quizPassed)
      .map((u) => u.unitCode);
  }, [snapshot.units]);

  const totalXp = useMemo(
    () => computeTotalXp(snapshot.units),
    [snapshot.units]
  );

  const completionPct = useMemo(() => {
    if (allRoadmapUnits.length === 0) return 0;
    return Math.round((completedUnitCodes.length / allRoadmapUnits.length) * 100);
  }, [allRoadmapUnits.length, completedUnitCodes.length]);

  const continueUnit = useMemo(() => {
    const nextIncomplete = allRoadmapUnits.find(
      (u) =>
        canAccessUnit(u.code, effectiveTier, isAuthenticated) &&
        !snapshot.units[u.code]?.quizPassed
    );
    return nextIncomplete ?? allRoadmapUnits[0];
  }, [allRoadmapUnits, effectiveTier, isAuthenticated, snapshot.units]);

  const streakDays = useMemo(() => {
    return Object.keys(snapshot.units).length > 0 ? 1 : 0;
  }, [snapshot.units]);

  const planLabel = useMemo(() => {
    return normalizePlanTier(
      effectiveTier === 'owner_testing' ? 'pro' : effectiveTier
    );
  }, [effectiveTier]);

  return {
    loaded,
    snapshot,
    effectiveTier,
    isAuthenticated,
    planLabel,
    completedUnitCodes,
    totalXp,
    completionPct,
    streakDays,
    continueUnit,
    saveUnitProgress,
    setDevPlanTier,
    devSwitcherVisible: devAllowed,
  };
}