"use client";

import { useEffect, useState } from "react";
import { isProUnlocked, PRO_UNLOCK_EVENT } from "@/lib/pro-unlock";

/** Client-only Pro unlock flag from localStorage (Upgrade Now), scoped per user. */
export function useProUnlocked(userId?: string | null): boolean {
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    setUnlocked(isProUnlocked(userId));

    function sync() {
      setUnlocked(isProUnlocked(userId));
    }

    window.addEventListener(PRO_UNLOCK_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PRO_UNLOCK_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [userId]);

  return unlocked;
}
