import Link from "next/link";
import { AlertTriangle, Lightbulb, Siren } from "lucide-react";
import type { BudgetView } from "@/app/actions/budgets";
import {
  approachingAlertMessage,
  overBudgetAlertMessage,
  suggestionsForCategory,
} from "@/lib/budget-advice";
import { formatCurrency } from "@/utils/format";

type BudgetAlertsProps = {
  budgets: BudgetView[];
};

export function BudgetAlerts({ budgets }: BudgetAlertsProps) {
  if (budgets.length === 0) {
    return (
      <div className="stat-card flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-sm text-muted">
          No budgets yet — set a Food cap to unlock approaching-limit alerts.
        </p>
        <Link
          href="/budgets"
          className="btn-outline rounded-xl px-3 py-2 text-xs font-semibold"
        >
          Set budgets
        </Link>
      </div>
    );
  }

  const over = budgets.filter((b) => b.alertLevel === "over");
  const watch = budgets.filter((b) => b.alertLevel === "warning");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Budget pulse</h2>
        <Link
          href="/budgets"
          className="text-xs font-semibold text-accent-cyan hover:underline"
        >
          Manage
        </Link>
      </div>

      {over.map((budget) => {
        const overBy = budget.spent - budget.monthlyLimit;
        const tips = suggestionsForCategory(budget.category, overBy);
        return (
          <div
            key={`over-${budget.id}`}
            className="rounded-2xl border border-danger/40 bg-danger-soft/80 p-4"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-danger/20 text-danger">
                <Siren className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-sm font-semibold text-danger">
                  Limit crossed — {budget.category}
                </p>
                <p className="text-sm text-danger/90">
                  {overBudgetAlertMessage(
                    budget.category,
                    budget.spent,
                    budget.monthlyLimit,
                  )}
                </p>
                <div className="rounded-xl border border-danger/20 bg-card/40 p-3">
                  <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-danger">
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden />
                    Suggestions
                  </p>
                  <ul className="space-y-1.5 text-sm text-foreground/90">
                    {tips.map((tip) => (
                      <li key={tip} className="flex gap-2">
                        <span className="text-danger" aria-hidden>
                          •
                        </span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {watch.map((budget) => (
        <div
          key={`warn-${budget.id}`}
          className="rounded-2xl border border-warning-border bg-warning-bg p-4"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-warning/20 text-warning">
              <AlertTriangle className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-semibold text-warning">
                Approaching limit — {budget.category}
              </p>
              <p className="text-sm text-warning/90">
                {approachingAlertMessage(
                  budget.category,
                  budget.percentUsed,
                  budget.remaining,
                )}
              </p>
              <p className="text-xs text-muted">
                Tip: pause discretionary {budget.category.toLowerCase()} spends
                until next month, or raise the cap on{" "}
                <Link href="/budgets" className="font-semibold underline">
                  Budgets
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      ))}

      <div className="grid gap-3 sm:grid-cols-2">
        {budgets.slice(0, 4).map((budget) => (
          <div key={budget.id} className="stat-card p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">{budget.category}</p>
              <p
                className={`text-xs font-semibold ${
                  budget.alertLevel === "over"
                    ? "text-danger"
                    : budget.alertLevel === "warning"
                      ? "text-warning"
                      : "text-muted"
                }`}
              >
                {budget.percentUsed}%
              </p>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted">
              <div
                className={`h-full rounded-full ${
                  budget.alertLevel === "over"
                    ? "bg-danger"
                    : budget.alertLevel === "warning"
                      ? "bg-warning"
                      : "bg-accent"
                }`}
                style={{ width: `${Math.min(budget.percentUsed, 100)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted">
              {formatCurrency(budget.spent)} /{" "}
              {formatCurrency(budget.monthlyLimit)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
