"use client";

/**
 * ExpenseList — renders expenses and stays in sync via Supabase Realtime.
 */

import Link from "next/link";
import { useCallback, useEffect, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DeleteExpenseButton } from "@/components/expenses/DeleteExpenseButton";
import { ToastStack, useToasts } from "@/components/ui/Toast";
import { useRealtimeExpenses } from "@/hooks/useRealtimeExpenses";
import type { ExpenseView } from "@/types/expense";
import { categoryIcon } from "@/utils/categoryIcon";
import { formatCurrency, formatDate } from "@/utils/format";

type ExpenseListProps = {
  initialExpenses: ExpenseView[];
  userId: string;
};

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
    };
    const message = messages[toast];
    if (!message) return;

    // Show toast first, then clear the query so refresh doesn't repeat it.
    pushToast(message);
    const clearTimer = window.setTimeout(() => {
      router.replace(pathname, { scroll: false });
    }, 50);

    return () => window.clearTimeout(clearTimer);
  }, [searchParams, pushToast, router, pathname]);

  return null;
}

export function ExpenseList({ initialExpenses, userId }: ExpenseListProps) {
  const { toasts, pushToast, dismissToast } = useToasts();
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

  return (
    <div className="space-y-4">
      <Suspense fallback={null}>
        <FlashToastFromQuery pushToast={pushToast} />
      </Suspense>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium ${
            isLive
              ? "bg-success-soft text-success"
              : "bg-surface-muted text-muted"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isLive ? "bg-live" : "bg-muted"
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
              <p className="text-sm text-muted">Recent expenses</p>
              <p className="font-amount text-2xl font-semibold tracking-tight">
                {formatCurrency(
                  expenses.reduce((sum, item) => sum + item.amount, 0),
                )}
              </p>
            </div>
            <Link
              href="/expenses/new"
              className="btn-primary rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              + Add expense
            </Link>
          </div>

          <ul className="space-y-3 md:hidden">
            {expenses.map((expense) => (
              <li key={expense.id} className="glass-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="text-xl" aria-hidden>
                      {categoryIcon(expense.category)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{expense.title}</p>
                      <p className="mt-0.5 text-sm text-muted">
                        {expense.category} · {formatDate(expense.date)}
                      </p>
                    </div>
                  </div>
                  <p className="font-amount shrink-0 font-semibold">
                    {formatCurrency(expense.amount)}
                  </p>
                </div>
                {expense.notes ? (
                  <p className="mt-2 text-sm text-muted">{expense.notes}</p>
                ) : null}
                <div className="mt-3 flex gap-4">
                  <Link
                    href={`/expenses/${expense.id}/edit`}
                    className="text-sm font-medium text-accent-ink hover:underline"
                  >
                    Edit
                  </Link>
                  <DeleteExpenseButton id={expense.id} title={expense.title} />
                </div>
              </li>
            ))}
          </ul>

          <div className="glass-card hidden overflow-hidden md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/80 text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Notes</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr
                    key={expense.id}
                    className="border-b border-border last:border-0 hover:bg-accent-soft/40"
                  >
                    <td className="px-4 py-3 font-medium">
                      <span className="mr-2" aria-hidden>
                        {categoryIcon(expense.category)}
                      </span>
                      {expense.title}
                    </td>
                    <td className="px-4 py-3">{expense.category}</td>
                    <td className="px-4 py-3">{formatDate(expense.date)}</td>
                    <td className="font-amount px-4 py-3">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="max-w-[12rem] truncate px-4 py-3 text-muted">
                      {expense.notes || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/expenses/${expense.id}/edit`}
                          className="font-medium text-accent-ink hover:underline"
                        >
                          Edit
                        </Link>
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

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
