"use client";

import { useTransition } from "react";
import { Copy } from "lucide-react";
import { duplicateExpense } from "@/app/actions/expenses";
import { broadcastExpenseChange } from "@/lib/supabase";

type DuplicateExpenseButtonProps = {
  id: string;
  title: string;
};

export function DuplicateExpenseButton({
  id,
  title,
}: DuplicateExpenseButtonProps) {
  const [pending, startTransition] = useTransition();

  function handleDuplicate() {
    startTransition(async () => {
      const result = await duplicateExpense(id);
      if (!result.success) {
        window.alert(result.error);
        return;
      }

      try {
        await broadcastExpenseChange({
          action: "INSERT",
          userId: result.userId,
          expense: result.expense,
        });
      } catch (error) {
        console.error("Realtime broadcast failed:", error);
      }

      window.location.assign("/dashboard?toast=duplicated");
    });
  }

  return (
    <button
      type="button"
      onClick={handleDuplicate}
      disabled={pending}
      title={`Duplicate “${title}”`}
      className="inline-flex items-center gap-1 text-sm font-medium text-accent-cyan hover:underline disabled:opacity-60"
    >
      <Copy className="h-3.5 w-3.5" aria-hidden />
      {pending ? "Copying…" : "Duplicate"}
    </button>
  );
}
