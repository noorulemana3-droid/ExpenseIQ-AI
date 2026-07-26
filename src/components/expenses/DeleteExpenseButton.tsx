"use client";

import { useTransition } from "react";
import { deleteExpense } from "@/app/actions/expenses";
import { broadcastExpenseChange } from "@/lib/supabase";

type DeleteExpenseButtonProps = {
  id: string;
  title: string;
};

export function DeleteExpenseButton({ id, title }: DeleteExpenseButtonProps) {
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm(`Delete “${title}”?`)) return;

    startTransition(async () => {
      const result = await deleteExpense(id);
      if (!result.success) {
        window.alert(result.error);
        return;
      }

      try {
        await broadcastExpenseChange({
          action: "DELETE",
          userId: result.userId,
          expenseId: result.expenseId,
        });
      } catch (error) {
        console.error("Realtime broadcast failed:", error);
      }

      window.location.assign("/dashboard?toast=deleted");
    });
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={pending}
      className="text-sm font-medium text-danger hover:underline disabled:opacity-60"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
