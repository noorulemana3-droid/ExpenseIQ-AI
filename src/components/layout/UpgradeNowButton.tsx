"use client";

import { useRouter } from "next/navigation";
import { unlockPro } from "@/lib/pro-unlock";
import { useProUnlocked } from "@/hooks/useProUnlocked";

export function UpgradeNowButton() {
  const router = useRouter();
  const unlocked = useProUnlocked();

  if (unlocked) {
    return (
      <button
        type="button"
        onClick={() => router.push("/budgets")}
        className="btn-primary inline-flex w-full items-center justify-center rounded-xl px-3 py-2 text-xs font-semibold"
      >
        Manage budgets
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        unlockPro();
        router.push("/budgets");
      }}
      className="btn-primary inline-flex w-full items-center justify-center rounded-xl px-3 py-2 text-xs font-semibold"
    >
      Upgrade Now
    </button>
  );
}
