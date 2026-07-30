/**
 * Loads expenses + Supabase Realtime updates (postgres_changes + broadcast),
 * matching the web dashboard so mobile stays in sync with web/extension.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import type { ExpenseView } from "../../../../shared/types/expense";
import { listExpenses } from "../lib/api";
import { supabase } from "../lib/supabase";

const EXPENSES_SYNC_CHANNEL = "expenses-sync";
const EXPENSE_CHANGE_EVENT = "expense_change";

type ExpenseChangePayload = {
  action: "INSERT" | "UPDATE" | "DELETE";
  userId: string;
  expense?: ExpenseView;
  expenseId?: string;
};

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

export function useExpenses(userId: string | undefined) {
  const [expenses, setExpenses] = useState<ExpenseView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const seenRef = useRef<Set<string>>(new Set());

  const remember = useCallback((key: string): boolean => {
    if (seenRef.current.has(key)) return false;
    seenRef.current.add(key);
    if (seenRef.current.size > 200) {
      seenRef.current.clear();
    }
    return true;
  }, []);

  const applyPayload = useCallback(
    (data: ExpenseChangePayload) => {
      if (data.userId !== userId) return;

      if (data.action === "INSERT" && data.expense) {
        const key = `INSERT:${data.expense.id}`;
        if (!remember(key)) return;
        setExpenses((current) => {
          if (current.some((item) => item.id === data.expense!.id)) {
            return current;
          }
          return sortExpenses([data.expense!, ...current]);
        });
        return;
      }

      if (data.action === "UPDATE" && data.expense) {
        const key = `UPDATE:${data.expense.id}:${data.expense.updatedAt}`;
        if (!remember(key)) return;
        setExpenses((current) =>
          sortExpenses(
            current.map((item) =>
              item.id === data.expense!.id ? data.expense! : item,
            ),
          ),
        );
        return;
      }

      if (data.action === "DELETE" && data.expenseId) {
        const key = `DELETE:${data.expenseId}`;
        if (!remember(key)) return;
        setExpenses((current) =>
          current.filter((item) => item.id !== data.expenseId),
        );
      }
    },
    [remember, userId],
  );

  const load = useCallback(async () => {
    if (!userId) return;
    setError(null);
    try {
      const data = await listExpenses();
      setExpenses(sortExpenses(data));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load expenses");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  useEffect(() => {
    if (!userId) return;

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
          applyPayload(payload as ExpenseChangePayload);
        },
      )
      .subscribe((status) => {
        setIsLive(status === "SUBSCRIBED");
      });

    return () => {
      setIsLive(false);
      void supabase.removeChannel(channel);
    };
  }, [applyPayload, userId]);

  function refresh() {
    setRefreshing(true);
    void load();
  }

  return {
    expenses,
    loading,
    error,
    refreshing,
    isLive,
    refresh,
    reload: load,
  };
}
