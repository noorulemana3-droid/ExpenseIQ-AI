/**
 * Calls the existing Next.js mobile API with the Supabase access token.
 * No business logic is duplicated — Prisma + Realtime stay on the server.
 */

import { Platform } from "react-native";
import type { ExpenseInput, ExpenseView } from "../../../../shared/types/expense";
import { supabase } from "./supabase";

const FETCH_TIMEOUT_MS = 12_000;

export function getApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, "");
  }
  if (Platform.OS === "android") return "http://10.0.2.2:3000";
  return "http://localhost:3000";
}

async function authHeaders(): Promise<HeadersInit> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("Not signed in");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.access_token}`,
  };
}

async function apiFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const base = getApiBaseUrl();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    return await fetch(`${base}${path}`, {
      ...init,
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(
        `API timed out after ${FETCH_TIMEOUT_MS / 1000}s. Is Next.js reachable at ${base}?`,
      );
    }
    throw new Error(
      `Cannot reach API at ${base}. Check EXPO_PUBLIC_API_URL and that npm run dev is running.`,
    );
  } finally {
    clearTimeout(timer);
  }
}

async function parseJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  let data: (T & { error?: string }) | null = null;

  try {
    data = text ? (JSON.parse(text) as T & { error?: string }) : null;
  } catch {
    throw new Error(
      `API returned non-JSON (${response.status}). Is Next.js on ${getApiBaseUrl()}?`,
    );
  }

  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }

  if (!data) {
    throw new Error(`Empty API response (${response.status})`);
  }

  return data;
}

export async function listExpenses(): Promise<ExpenseView[]> {
  const response = await apiFetch("/api/mobile/expenses", {
    headers: await authHeaders(),
  });
  const data = await parseJson<{ expenses: ExpenseView[] }>(response);
  return data.expenses;
}

export async function createExpense(
  input: ExpenseInput,
): Promise<ExpenseView> {
  const response = await apiFetch("/api/mobile/expenses", {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ expense: ExpenseView }>(response);
  return data.expense;
}

export async function updateExpense(
  id: string,
  input: ExpenseInput,
): Promise<ExpenseView> {
  const response = await apiFetch(`/api/mobile/expenses/${id}`, {
    method: "PUT",
    headers: await authHeaders(),
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ expense: ExpenseView }>(response);
  return data.expense;
}

export async function deleteExpense(id: string): Promise<void> {
  const response = await apiFetch(`/api/mobile/expenses/${id}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
  await parseJson<{ success: boolean }>(response);
}
