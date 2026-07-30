"use client";

/**
 * useRealtimeExpenses
 * -------------------
 * Keeps the expense list live via:
 * 1) Supabase postgres_changes on `expenses`
 * 2) Broadcast fallback (`expenses-sync`) used after CRUD
 *
 * Unsubscribes on unmount to avoid memory leaks.
 */

import { useEffect, useRef, useState } from "react";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import {
  createClient,
  EXPENSE_CHANGE_EVENT,
  EXPENSES_SYNC_CHANNEL,
  type ExpenseRealtimePayload,
} from "@/lib/supabase";
import type { ExpenseView } from "@/types/expense";

type DbExpenseRow = {
  id: string;
  title: string;
  amount: string | number;
  category: string;
  date: string;
  notes: string | null;
  receiptUrl?: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

type UseRealtimeExpensesOptions = {
  initialExpenses: ExpenseView[];
  userId: string;
  onEvent?: (message: string) => void;
};

function sortExpenses(expenses: ExpenseView[]): ExpenseView[] {
  return [...expenses].sort((a, b) => {
    const byDate = new Date(b.date).getTime() - new Date(a.date).getTime();
    if (byDate !== 0) return byDate;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

function mapRow(row: DbExpenseRow): ExpenseView {
  return {
    id: row.id,
    title: row.title,
    amount: typeof row.amount === "number" ? row.amount : Number(row.amount),
    category: row.category,
    date:
      typeof row.date === "string"
        ? row.date
        : new Date(row.date).toISOString(),
    notes: row.notes,
    receiptUrl: row.receiptUrl ?? null,
    createdAt:
      typeof row.createdAt === "string"
        ? row.createdAt
        : new Date(row.createdAt).toISOString(),
    updatedAt:
      typeof row.updatedAt === "string"
        ? row.updatedAt
        : new Date(row.updatedAt).toISOString(),
  };
}

function toastForAction(action: ExpenseRealtimePayload["action"]): string {
  if (action === "INSERT") return "New expense added";
  if (action === "UPDATE") return "Expense updated";
  return "Expense deleted";
}

export function useRealtimeExpenses({
  initialExpenses,
  userId,
  onEvent,
}: UseRealtimeExpensesOptions) {
  const [expenses, setExpenses] = useState<ExpenseView[]>(() =>
    sortExpenses(initialExpenses),
  );
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;
  const seenEventsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setExpenses(sortExpenses(initialExpenses));
  }, [initialExpenses]);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;
    const supabase = createClient();

    function remember(key: string): boolean {
      if (seenEventsRef.current.has(key)) return false;
      seenEventsRef.current.add(key);
      // Prevent unbounded growth
      if (seenEventsRef.current.size > 200) {
        seenEventsRef.current.clear();
      }
      return true;
    }

    function applyPayload(payload: ExpenseRealtimePayload) {
      if (payload.userId !== userId) return;

      const normalize = (
        expense: NonNullable<ExpenseRealtimePayload["expense"]>,
      ): ExpenseView => ({
        ...expense,
        receiptUrl: expense.receiptUrl ?? null,
      });

      if (payload.action === "INSERT" && payload.expense) {
        const next = normalize(payload.expense);
        const key = `INSERT:${next.id}`;
        if (!remember(key)) return;
        setExpenses((current) => {
          if (current.some((item) => item.id === next.id)) {
            return current;
          }
          return sortExpenses([next, ...current]);
        });
        onEventRef.current?.(toastForAction("INSERT"));
        return;
      }

      if (payload.action === "UPDATE" && payload.expense) {
        const next = normalize(payload.expense);
        const key = `UPDATE:${next.id}:${next.updatedAt}`;
        if (!remember(key)) return;
        setExpenses((current) =>
          sortExpenses(
            current.map((item) => (item.id === next.id ? next : item)),
          ),
        );
        onEventRef.current?.(toastForAction("UPDATE"));
        return;
      }

      if (payload.action === "DELETE" && payload.expenseId) {
        const key = `DELETE:${payload.expenseId}`;
        if (!remember(key)) return;
        setExpenses((current) =>
          current.filter((item) => item.id !== payload.expenseId),
        );
        onEventRef.current?.(toastForAction("DELETE"));
      }
    }

    const channel = supabase
      .channel(EXPENSES_SYNC_CHANNEL, {
        config: { broadcast: { self: true } },
      })
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "expenses",
        },
        (payload: RealtimePostgresChangesPayload<DbExpenseRow>) => {
          if (cancelled) return;

          if (payload.eventType === "INSERT" && payload.new) {
            const row = payload.new as DbExpenseRow;
            if (row.userId !== userId) return;
            applyPayload({
              action: "INSERT",
              userId: row.userId,
              expense: mapRow(row),
            });
            return;
          }

          if (payload.eventType === "UPDATE" && payload.new) {
            const row = payload.new as DbExpenseRow;
            if (row.userId !== userId) return;
            applyPayload({
              action: "UPDATE",
              userId: row.userId,
              expense: mapRow(row),
            });
            return;
          }

          if (payload.eventType === "DELETE" && payload.old) {
            const row = payload.old as DbExpenseRow;
            if (row.userId && row.userId !== userId) return;
            if (!row.id) return;
            applyPayload({
              action: "DELETE",
              userId,
              expenseId: row.id,
            });
          }
        },
      )
      .on(
        "broadcast",
        { event: EXPENSE_CHANGE_EVENT },
        ({ payload }) => {
          if (cancelled) return;
          applyPayload(payload as ExpenseRealtimePayload);
        },
      )
      .subscribe((status, err) => {
        if (cancelled) return;

        if (status === "SUBSCRIBED") {
          setIsLive(true);
          setConnectionError(null);
          return;
        }

        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setIsLive(false);
          setConnectionError(
            err?.message ||
              "Realtime connection issue. Changes may need a refresh.",
          );
          return;
        }

        if (status === "CLOSED") {
          setIsLive(false);
        }
      });

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  return { expenses, connectionError, isLive };
}
