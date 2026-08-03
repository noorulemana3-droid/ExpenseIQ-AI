"use client";

import { useEffect, useState } from "react";
import {
  isProUnlocked,
  PRO_UNLOCK_EVENT,
} from "@/lib/pro-unlock";

/** Client-only Pro unlock flag from localStorage (Upgrade Now). */
export function useProUnlocked(): boolean {
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    setUnlocked(isProUnlocked());

    function sync() {
      setUnlocked(isProUnlocked());
    }

    window.addEventListener(PRO_UNLOCK_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PRO_UNLOCK_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return unlocked;
}
