const STORAGE_KEY = "house-tasks:resident";

export interface StoredResident {
  id: string;
  name: string;
}

/** Reads the locally-remembered resident, if any. Safe to call on the server (returns null). */
export function getStoredResident(): StoredResident | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (typeof parsed?.id === "string" && typeof parsed?.name === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function setStoredResident(resident: StoredResident) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resident));
  } catch {
    // localStorage can be unavailable (private browsing, disabled) — the
    // identity just won't persist across visits in that case.
  }
}
