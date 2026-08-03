/** Soft Pro unlock for portfolio demo (client-side, per user). */

export const PRO_UNLOCK_EVENT = "expenseiq-pro-unlock";

/** Bump this to invalidate old browser unlock flags for demos. */
const UNLOCK_VERSION = "v3";

function storageKey(userId: string): string {
  return `expenseiq.pro.${UNLOCK_VERSION}.${userId}`;
}

/** Remove legacy / previous-version unlock keys so demos start locked. */
function purgeStaleUnlockKeys(keepUserId?: string | null): void {
  if (typeof window === "undefined") return;
  try {
    const keep = keepUserId ? storageKey(keepUserId) : null;
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key) continue;
      const isUnlockKey =
        key === "expenseiq-pro-unlocked" ||
        key.startsWith("expenseiq-pro-unlocked:") ||
        key.startsWith("expenseiq.pro.");
      if (isUnlockKey && key !== keep) {
        toRemove.push(key);
      }
    }
    for (const key of toRemove) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore quota / private mode failures.
  }
}

export function isProUnlocked(userId?: string | null): boolean {
  if (typeof window === "undefined" || !userId) return false;
  try {
    purgeStaleUnlockKeys(userId);
    return window.localStorage.getItem(storageKey(userId)) === "1";
  } catch {
    return false;
  }
}

export function unlockPro(userId?: string | null): void {
  if (typeof window === "undefined" || !userId) return;
  try {
    purgeStaleUnlockKeys(userId);
    window.localStorage.setItem(storageKey(userId), "1");
    window.dispatchEvent(new Event(PRO_UNLOCK_EVENT));
  } catch {
    // Ignore quota / private mode failures.
  }
}

export function clearProUnlock(userId?: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (userId) {
      window.localStorage.removeItem(storageKey(userId));
    }
    purgeStaleUnlockKeys(null);
    window.dispatchEvent(new Event(PRO_UNLOCK_EVENT));
  } catch {
    // Ignore quota / private mode failures.
  }
}
