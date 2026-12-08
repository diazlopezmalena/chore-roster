"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { validateHouseRotation } from "@/app/(app)/house/actions";

const STORAGE_KEY = "house-tasks:rotation-checked-date";

function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Renders nothing. On mount, checks sessionStorage for the last date
 * this browser session validated the house's rotation. Only calls the
 * server when that's missing (first open this session) or stale
 * (date has rolled over) — every other render skips the check
 * entirely. This is purely a client-side optimization to avoid asking
 * unnecessarily; the database (via validateHouseRotation) remains the
 * only thing that decides whether an advance is actually due.
 */
export function RotationSessionGate({ houseId }: { houseId: string }) {
  const router = useRouter();
  const firedThisMount = useRef(false);

  useEffect(() => {
    if (firedThisMount.current) return;
    firedThisMount.current = true;

    const today = todayDateString();

    let storedDate: string | null = null;
    try {
      storedDate = window.sessionStorage.getItem(STORAGE_KEY);
    } catch {
      // sessionStorage unavailable (private browsing, etc.) — fall
      // through and validate; safest default when we can't remember.
    }

    if (storedDate === today) return;

    validateHouseRotation(houseId).then(({ advanced }) => {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, today);
      } catch {
        // Not fatal — just means we'll re-validate next navigation too.
      }
      if (advanced) {
        router.refresh();
      }
    });
  }, [houseId, router]);

  return null;
}
