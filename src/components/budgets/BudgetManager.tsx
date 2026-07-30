"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import {
  deleteBudget,
  upsertBudget,
  type BudgetView,
} from "@/app/actions/budgets";
import { EXPENSE_CATEGORIES } from "@/types/expense";
import { formatCurrency } from "@/utils/format";

type BudgetManagerProps = {
  initialBudgets: BudgetView[];
};

export function BudgetManager({ initialBudgets }: BudgetManagerProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      try {
        const result = await upsertBudget(formData);
        if (!result.success) {
          setError(result.error);
          return;
        }
        form.reset();
        setSuccess("Budget saved.");
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not save budget");
      }
    });
  }

  function handleDelete(id: string) {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      try {
        const result = await deleteBudget(id);
        if (!result.success) {
          setError(result.error);
          return;
        }
        setSuccess("Budget removed.");
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not delete budget");
      }
    });
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="glass-card space-y-4 rounded-2xl p-5"
      >
        <h2 className="font-display text-lg font-semibold">Set a monthly cap</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-medium">
              Category
            </label>
            <select
              id="category"
              name="category"
              required
              className="w-full rounded-lg input-field px-3 py-2.5 text-sm"
              defaultValue="Food"
            >
              {EXPENSE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="monthlyLimit"
              className="mb-1.5 block text-sm font-medium"
            >
              Monthly limit
            </label>
            <input
              id="monthlyLimit"
              name="monthlyLimit"
              type="number"
              min="1"
              step="0.01"
              required
              placeholder="e.g. 200"
              className="w-full rounded-lg input-field px-3 py-2.5 text-sm"
            />
          </div>
        </div>
        {error ? (
          <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}
        {success ? (
          <p className="rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
            {success}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="btn-primary rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save budget"}
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold">This month</h2>
        {initialBudgets.length === 0 ? (
          <p className="text-sm text-muted">
            No budgets yet. Add a Food or Shopping cap to get started.
          </p>
        ) : (
          initialBudgets.map((budget) => (
            <div key={budget.id} className="stat-card space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{budget.category}</p>
                  <p className="mt-1 text-xs text-muted">
                    {formatCurrency(budget.spent)} of{" "}
                    {formatCurrency(budget.monthlyLimit)} ·{" "}
                    {budget.overBudget || budget.alertLevel === "over" ? (
                      <span className="font-semibold text-danger">
                        Over budget
                      </span>
                    ) : budget.alertLevel === "warning" ? (
                      <span className="font-semibold text-warning">
                        Approaching limit
                      </span>
                    ) : (
                      <span className="text-success">
                        {formatCurrency(budget.remaining)} left
                      </span>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => handleDelete(budget.id)}
                  className="text-sm font-medium text-danger hover:underline disabled:opacity-60"
                >
                  Remove
                </button>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className={`h-full rounded-full ${
                    budget.alertLevel === "over" || budget.overBudget
                      ? "bg-danger"
                      : budget.alertLevel === "warning"
                        ? "bg-warning"
                        : "bg-accent"
                  }`}
                  style={{
                    width: `${Math.min(budget.percentUsed, 100)}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted">{budget.percentUsed}% used</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
