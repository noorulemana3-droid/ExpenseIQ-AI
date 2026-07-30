"use client";

/**
 * ExpenseList — renders expenses and stays in sync via Supabase Realtime.
 */

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DeleteExpenseButton } from "@/components/expenses/DeleteExpenseButton";
import { DuplicateExpenseButton } from "@/components/expenses/DuplicateExpenseButton";
import { ToastStack, useToasts } from "@/components/ui/Toast";
import { useRealtimeExpenses } from "@/hooks/useRealtimeExpenses";
import { EXPENSE_CATEGORIES, type ExpenseView } from "@/types/expense";
import { categoryIcon } from "@/utils/categoryIcon";
import { categoryPillClass } from "@/utils/categoryStyle";
import { formatCurrency, formatDate } from "@/utils/format";
import { Pencil, Search } from "lucide-react";

type ExpenseListProps = {
  initialExpenses: ExpenseView[];
  userId: string;
  variant?: "default" | "desktop";
};

function merchantInitials(title: string) {
  const parts = title.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "EX";
}

function FlashToastFromQuery({
  pushToast,
}: {
  pushToast: (text: string) => void;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const toast = searchParams.get("toast");
    if (!toast) return;

    const messages: Record<string, string> = {
      added: "New expense added successfully",
      updated: "Expense updated successfully",
      deleted: "Expense deleted successfully",
      duplicated: "Expense duplicated for today",
      "budget-warn":
        "Heads up — this category is nearing its monthly budget limit.",
      "budget-over":
        "Budget limit crossed — see dashboard suggestions to get back on track.",
      budget:
        "Budget limit crossed — see dashboard suggestions to get back on track.",
    };
    const message = messages[toast];
    if (!message) return;

    pushToast(message);
    const clearTimer = window.setTimeout(() => {
      router.replace(pathname, { scroll: false });
    }, 50);

    return () => window.clearTimeout(clearTimer);
  }, [searchParams, pushToast, router, pathname]);

  return null;
}

export function ExpenseList({
  initialExpenses,
  userId,
  variant = "default",
}: ExpenseListProps) {
  const { toasts, pushToast, dismissToast } = useToasts();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const onEvent = useCallback(
    (message: string) => {
      pushToast(message);
    },
    [pushToast],
  );

  const { expenses, connectionError, isLive } = useRealtimeExpenses({
    initialExpenses,
    userId,
    onEvent,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expenses.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.notes ?? "").toLowerCase().includes(q)
      );
    });
  }, [expenses, query, category]);

  const desktop = variant === "desktop";
  const visible = filtered.slice(0, desktop ? 8 : filtered.length);

  return (
    <div className="space-y-4">
      <Suspense fallback={null}>
        <FlashToastFromQuery pushToast={pushToast} />
      </Suspense>
      <div className="flex flex-wrap items-center justify-end gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold ${
            isLive
              ? "bg-success-soft text-success ring-1 ring-success/30"
              : "bg-surface-muted text-muted"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isLive ? "bg-live animate-pulse" : "bg-muted"
            }`}
          />
          {isLive ? "Realtime sync active" : "Connecting…"}
        </span>
        {connectionError ? (
          <span className="text-danger">{connectionError}</span>
        ) : null}
      </div>

      {expenses.length === 0 ? (
        <div className="glass-card px-6 py-14 text-center">
          <p className="text-3xl" aria-hidden>
            💼
          </p>
          <p className="mt-3 font-display text-lg font-semibold">
            No expenses yet!
          </p>
          <p className="mt-1 text-sm text-muted">
            Start by adding your first expense.
          </p>
          <Link
            href="/expenses/new"
            className="btn-primary mt-5 inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold"
          >
            Add expense
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold">
                Recent Expenses
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                {filtered.length === expenses.length
                  ? "Latest activity across your account"
                  : `Showing ${filtered.length} of ${expenses.length} expenses`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/analytics"
                className="text-sm font-semibold text-accent hover:underline"
              >
                View All
              </Link>
              {!desktop ? (
                <Link
                  href="/expenses/new"
                  className="btn-primary rounded-xl px-4 py-2.5 text-sm font-semibold"
                >
                  + Add expense
                </Link>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search expenses</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, category, notes…"
                className="w-full rounded-xl input-field py-2.5 pl-10 pr-3 text-sm"
              />
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl input-field px-3 py-2.5 text-sm sm:w-44"
              aria-label="Filter by category"
            >
              <option value="All">All categories</option>
              {EXPENSE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="glass-card px-6 py-10 text-center">
              <p className="font-display font-semibold">No matches</p>
              <p className="mt-1 text-sm text-muted">
                Try another search or clear the category filter.
              </p>
            </div>
          ) : (
            <>
              <ul className="space-y-3 md:hidden">
                {visible.map((expense) => (
                  <li key={expense.id} className="glass-card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-xs font-bold text-accent-ink">
                          {merchantInitials(expense.title)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{expense.title}</p>
                          <span
                            className={`category-pill mt-1 ${categoryPillClass(expense.category)}`}
                          >
                            {expense.category}
                          </span>
                          <p className="mt-1 text-sm text-muted">
                            {formatDate(expense.date)}
                          </p>
                        </div>
                      </div>
                      <p className="font-amount shrink-0 font-semibold text-danger">
                        -{formatCurrency(expense.amount)}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-4">
                      <Link
                        href={`/expenses/${expense.id}/edit`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden />
                        Edit
                      </Link>
                      <DuplicateExpenseButton
                        id={expense.id}
                        title={expense.title}
                      />
                      <DeleteExpenseButton
                        id={expense.id}
                        title={expense.title}
                      />
                    </div>
                  </li>
                ))}
              </ul>

              <div className="glass-card hidden overflow-hidden md:block">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-border bg-surface-muted/80 text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Merchant</th>
                      <th className="px-4 py-3 font-semibold">Category</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold">Method</th>
                      <th className="px-4 py-3 font-semibold">Amount</th>
                      <th className="px-4 py-3 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((expense) => (
                      <tr
                        key={expense.id}
                        className="border-b border-border last:border-0 hover:bg-accent-soft/40"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-xs font-bold text-accent-ink">
                              {merchantInitials(expense.title)}
                            </span>
                            <span className="font-medium">{expense.title}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`category-pill ${categoryPillClass(expense.category)}`}
                          >
                            <span aria-hidden>
                              {categoryIcon(expense.category)}
                            </span>
                            {expense.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {formatDate(expense.date)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-lg bg-surface-muted px-2 py-1 text-xs font-medium text-accent-ink">
                            {expense.notes?.trim()
                              ? expense.notes.slice(0, 18)
                              : "Logged"}
                          </span>
                        </td>
                        <td className="font-amount px-4 py-3 font-semibold text-danger">
                          -{formatCurrency(expense.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <Link
                              href={`/expenses/${expense.id}/edit`}
                              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden />
                              Edit
                            </Link>
                            <DuplicateExpenseButton
                              id={expense.id}
                              title={expense.title}
                            />
                            <DeleteExpenseButton
                              id={expense.id}
                              title={expense.title}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
