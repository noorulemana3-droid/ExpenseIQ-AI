/**
 * Loads expenses + Supabase Realtime (broadcast) updates.
 * Exposes loading / error / live connection state for the UI.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { ExpenseView } from "../../../../shared/types/expense";
import { listExpenses } from "../lib/api";
import { supabase } from "../lib/supabase";

type ExpenseChangePayload = {
  action: "INSERT" | "UPDATE" | "DELETE";
  userId: string;
  expense?: ExpenseView;
  expenseId?: string;
};

export function useExpenses(userId: string | undefined) {
  const [expenses, setExpenses] = useState<ExpenseView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const seenRef = useRef<Set<string>>(new Set());

  const load = useCallback(async () => {
    if (!userId) return;
    setError(null);
    try {
      const data = await listExpenses();
      setExpenses(data);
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
      .channel("expenses-sync")
      .on(
        "broadcast",
        { event: "expense_change" },
        ({ payload }) => {
          const data = payload as ExpenseChangePayload;
          if (data.userId !== userId) return;

          if (data.action === "INSERT" && data.expense) {
            const key = `INSERT:${data.expense.id}`;
            if (seenRef.current.has(key)) return;
            seenRef.current.add(key);
            setExpenses((current) => {
              if (current.some((item) => item.id === data.expense!.id)) {
                return current;
              }
              return [data.expense!, ...current];
            });
            return;
          }

          if (data.action === "UPDATE" && data.expense) {
            setExpenses((current) =>
              current.map((item) =>
                item.id === data.expense!.id ? data.expense! : item,
              ),
            );
            return;
          }

          if (data.action === "DELETE" && data.expenseId) {
            setExpenses((current) =>
              current.filter((item) => item.id !== data.expenseId),
            );
          }
        },
      )
      .subscribe((status) => {
        setIsLive(status === "SUBSCRIBED");
      });

    return () => {
      setIsLive(false);
      void supabase.removeChannel(channel);
    };
  }, [userId]);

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
