/** Soft Pro unlock for portfolio demo (client-side, per user). */

export const PRO_UNLOCK_EVENT = "expenseiq-pro-unlock";
const LEGACY_UNLOCK_KEY = "expenseiq-pro-unlocked";

function storageKey(userId: string): string {
  return `expenseiq-pro-unlocked:${userId}`;
}

export function isProUnlocked(userId?: string | null): boolean {
  if (typeof window === "undefined" || !userId) return false;
  try {
    // Drop the old browser-wide flag so accounts start locked independently.
    window.localStorage.removeItem(LEGACY_UNLOCK_KEY);
    return window.localStorage.getItem(storageKey(userId)) === "1";
  } catch {
    return false;
  }
}

export function unlockPro(userId?: string | null): void {
  if (typeof window === "undefined" || !userId) return;
  try {
    window.localStorage.removeItem(LEGACY_UNLOCK_KEY);
    window.localStorage.setItem(storageKey(userId), "1");
    window.dispatchEvent(new Event(PRO_UNLOCK_EVENT));
  } catch {
    // Ignore quota / private mode failures.
  }
}
