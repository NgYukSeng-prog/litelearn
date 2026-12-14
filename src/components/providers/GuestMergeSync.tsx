'use client';

import { useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import {
  clearGuestProgress,
  readGuestProgress,
} from '@/lib/progress/guestStore';

export function GuestMergeSync() {
  const { status, data } = useSession();
  const mergedForUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (status !== 'authenticated' || !data?.user?.id) return;
    if (mergedForUserRef.current === data.user.id) return;

    const guest = readGuestProgress();
    const hasGuestUnits = Object.keys(guest.units).length > 0;
    mergedForUserRef.current = data.user.id;

    if (!hasGuestUnits) return;

    fetch('/api/progress/merge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ units: guest.units }),
    })
      .then((res) => {
        if (res.ok) {
          clearGuestProgress();
        }
      })
      .catch(() => {
        // Retry next session if offline
        mergedForUserRef.current = null;
      });
  }, [status, data?.user?.id]);

  return null;
}