/**
 * Server-side Realtime broadcast helper.
 * Used by API routes (e.g. Chrome extension) so the dashboard updates live.
 */

import { createClient } from "@supabase/supabase-js";
import {
  EXPENSE_CHANGE_EVENT,
  EXPENSES_SYNC_CHANNEL,
  type ExpenseRealtimePayload,
} from "@/lib/supabase";

export async function broadcastExpenseChangeServer(
  payload: ExpenseRealtimePayload,
): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    console.warn("Supabase env missing for realtime broadcast");
    return;
  }

  try {
    const supabase = createClient(url, anonKey);
    const channel = supabase.channel(EXPENSES_SYNC_CHANNEL);

    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error("Realtime subscribe timed out"));
      }, 2500);

      channel.subscribe((status) => {
        if (status === "SUBSCRIBED") {
          clearTimeout(timeout);
          resolve();
        }
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          clearTimeout(timeout);
          reject(new Error(`Realtime subscribe failed: ${status}`));
        }
      });
    });

    await channel.send({
      type: "broadcast",
      event: EXPENSE_CHANGE_EVENT,
      payload,
    });

    await supabase.removeChannel(channel);
  } catch (err) {
    // Don't block mobile/API CRUD if broadcast is slow or offline.
    console.warn("Realtime broadcast skipped:", err);
  }
}
