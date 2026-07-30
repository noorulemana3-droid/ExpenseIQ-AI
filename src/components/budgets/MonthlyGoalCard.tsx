"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import {
  clearMonthlyGoal,
  upsertMonthlyGoal,
  type MonthlyGoalView,
} from "@/app/actions/goals";
import { formatCurrency } from "@/utils/format";
import { Target } from "lucide-react";

type MonthlyGoalCardProps = {
  goal: MonthlyGoalView | null;
};

export function MonthlyGoalCard({ goal }: MonthlyGoalCardProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      try {
        const result = await upsertMonthlyGoal(formData);
        if (!result.success) {
          setError(result.error);
          return;
        }
        form.reset();
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not save goal");
      }
    });
  }

  function handleClear() {
    setError(null);
    startTransition(async () => {
      const result = await clearMonthlyGoal();
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="stat-card space-y-4 p-5">
      <div className="flex items-center gap-2 text-accent-cyan">
        <Target className="h-4 w-4" aria-hidden />
        <p className="text-xs font-semibold uppercase tracking-wide">
          Monthly spending goal
        </p>
      </div>

      {goal ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-sm text-muted">Spent this month</p>
              <p className="font-amount text-2xl font-semibold">
                {formatCurrency(goal.spent)}
              </p>
            </div>
            <p className="text-sm text-muted">
              of {formatCurrency(goal.amount)}
            </p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
            <div
              className={`h-full rounded-full ${
                goal.alertLevel === "over"
                  ? "bg-danger"
                  : goal.alertLevel === "warning"
                    ? "bg-warning"
                    : "bg-accent"
              }`}
              style={{ width: `${Math.min(goal.percentUsed, 100)}%` }}
            />
          </div>
          <p
            className={`text-xs font-semibold ${
              goal.alertLevel === "over"
                ? "text-danger"
                : goal.alertLevel === "warning"
                  ? "text-warning"
                  : "text-success"
            }`}
          >
            {goal.alertLevel === "over"
              ? `Over goal by ${formatCurrency(Math.abs(goal.remaining))}`
              : goal.alertLevel === "warning"
                ? `${goal.percentUsed}% used — ${formatCurrency(goal.remaining)} left`
                : `${formatCurrency(goal.remaining)} remaining (${goal.percentUsed}% used)`}
          </p>
          <button
            type="button"
            onClick={handleClear}
            disabled={pending}
            className="text-xs font-medium text-muted hover:text-danger disabled:opacity-60"
          >
            Clear goal
          </button>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-3">
          <p className="text-sm text-muted">
            Set an overall monthly spend target (on top of category budgets).
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              name="amount"
              type="number"
              min="1"
              step="0.01"
              required
              placeholder="e.g. 1500"
              className="min-w-[8rem] flex-1 rounded-xl input-field px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={pending}
              className="btn-primary rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
            >
              {pending ? "Saving…" : "Set goal"}
            </button>
          </div>
          <Link
            href="/budgets"
            className="inline-block text-xs font-semibold text-accent-cyan hover:underline"
          >
            Or manage category budgets →
          </Link>
        </form>
      )}

      {error ? (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
