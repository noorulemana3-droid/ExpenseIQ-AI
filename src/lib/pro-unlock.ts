/** Soft Pro unlock for portfolio demo (client-side only). */

export const PRO_UNLOCK_STORAGE_KEY = "expenseiq-pro-unlocked";
export const PRO_UNLOCK_EVENT = "expenseiq-pro-unlock";

export function isProUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PRO_UNLOCK_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function unlockPro(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRO_UNLOCK_STORAGE_KEY, "1");
    window.dispatchEvent(new Event(PRO_UNLOCK_EVENT));
  } catch {
    // Ignore quota / private mode failures.
  }
}
