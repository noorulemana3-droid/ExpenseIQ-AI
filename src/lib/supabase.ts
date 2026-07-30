/**
 * Browser Supabase client used by Realtime subscriptions and Client Components.
 */

import { createBrowserClient } from "@supabase/ssr";

export const EXPENSES_SYNC_CHANNEL = "expenses-sync";
export const EXPENSE_CHANGE_EVENT = "expense_change";

export type ExpenseRealtimePayload = {
  action: "INSERT" | "UPDATE" | "DELETE";
  userId: string;
  expense?: {
    id: string;
    title: string;
    amount: number;
    category: string;
    date: string;
    notes: string | null;
    receiptUrl?: string | null;
    createdAt: string;
    updatedAt: string;
  };
  expenseId?: string;
};

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY",
    );
  }

  return createBrowserClient(url, anonKey);
}

/**
 * Broadcast an expense change so every open tab updates immediately.
 * Works even when postgres_changes misses Prisma/pooler writes.
 */
export async function broadcastExpenseChange(payload: ExpenseRealtimePayload) {
  const supabase = createClient();
  const channel = supabase.channel(EXPENSES_SYNC_CHANNEL, {
    config: { broadcast: { self: true } },
  });

  await new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      reject(new Error("Realtime broadcast subscribe timed out"));
    }, 5000);

    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        window.clearTimeout(timeout);
        resolve();
      }
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        window.clearTimeout(timeout);
        reject(new Error("Realtime broadcast subscribe failed"));
      }
    });
  });

  await channel.send({
    type: "broadcast",
    event: EXPENSE_CHANGE_EVENT,
    payload,
  });

  await supabase.removeChannel(channel);
}
