"use server";

/**
 * Server Actions for expense CRUD.
 * Every action verifies the Supabase session and scopes queries by userId.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { createClient } from "@/lib/supabase/server";
import type { ExpenseView } from "@/types/expense";

const expenseSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  category: z.string().trim().min(1, "Category is required"),
  date: z.string().min(1, "Date is required"),
  notes: z.string().trim().max(500).optional(),
});

async function requireUserId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return user.id;
}

function toExpenseView(expense: {
  id: string;
  title: string;
  amount: { toNumber(): number } | number;
  category: string;
  date: Date;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}): ExpenseView {
  const amount =
    typeof expense.amount === "number"
      ? expense.amount
      : expense.amount.toNumber();

  return {
    id: expense.id,
    title: expense.title,
    amount,
    category: expense.category,
    date: expense.date.toISOString(),
    notes: expense.notes,
    createdAt: expense.createdAt.toISOString(),
    updatedAt: expense.updatedAt.toISOString(),
  };
}

export type ActionResult =
  | {
      success: true;
      action: "INSERT" | "UPDATE" | "DELETE";
      expense?: ExpenseView;
      expenseId?: string;
      userId: string;
    }
  | { success: false; error: string };

function dbErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : "Database error";
  if (message.includes("Can't reach database server")) {
    return "Cannot reach the database. Restart the dev server after updating .env.local.";
  }
  return message;
}

export const getExpenses = cache(async (): Promise<ExpenseView[]> => {
  const userId = await requireUserId();

  try {
    const expenses = await prisma.expense.findMany({
      where: { userId },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    return expenses.map(toExpenseView);
  } catch (error) {
    console.error("getExpenses failed:", error);
    throw new Error(dbErrorMessage(error));
  }
});

export async function getExpenseById(id: string): Promise<ExpenseView | null> {
  const userId = await requireUserId();

  const expense = await prisma.expense.findFirst({
    where: { id, userId },
  });

  return expense ? toExpenseView(expense) : null;
}

export async function createExpense(
  formData: FormData,
): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsed = expenseSchema.safeParse({
    title: formData.get("title"),
    amount: formData.get("amount"),
    category: formData.get("category"),
    date: formData.get("date"),
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const { title, amount, category, date, notes } = parsed.data;

  try {
    const created = await prisma.expense.create({
      data: {
        title,
        amount,
        category,
        date: new Date(date),
        notes: notes || null,
        userId,
      },
    });

    revalidatePath("/dashboard");
    return {
      success: true,
      action: "INSERT",
      userId,
      expense: toExpenseView(created),
    };
  } catch (error) {
    return { success: false, error: dbErrorMessage(error) };
  }
}

export async function updateExpense(
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  const userId = await requireUserId();

  const parsed = expenseSchema.safeParse({
    title: formData.get("title"),
    amount: formData.get("amount"),
    category: formData.get("category"),
    date: formData.get("date"),
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const existing = await prisma.expense.findFirst({
    where: { id, userId },
  });

  if (!existing) {
    return { success: false, error: "Expense not found" };
  }

  const { title, amount, category, date, notes } = parsed.data;

  try {
    const updated = await prisma.expense.update({
      where: { id },
      data: {
        title,
        amount,
        category,
        date: new Date(date),
        notes: notes || null,
      },
    });

    revalidatePath("/dashboard");
    return {
      success: true,
      action: "UPDATE",
      userId,
      expense: toExpenseView(updated),
    };
  } catch (error) {
    return { success: false, error: dbErrorMessage(error) };
  }
}

export async function deleteExpense(id: string): Promise<ActionResult> {
  const userId = await requireUserId();

  const existing = await prisma.expense.findFirst({
    where: { id, userId },
  });

  if (!existing) {
    return { success: false, error: "Expense not found" };
  }

  try {
    await prisma.expense.delete({ where: { id } });
  } catch (error) {
    return { success: false, error: dbErrorMessage(error) };
  }

  revalidatePath("/dashboard");
  return {
    success: true,
    action: "DELETE",
    userId,
    expenseId: id,
  };
}
