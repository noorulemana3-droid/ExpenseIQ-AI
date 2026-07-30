"use server";

/**
 * Overall monthly spending goal (separate from per-category budgets).
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { createClient } from "@/lib/supabase/server";
import { budgetAlertLevel, type BudgetAlertLevel } from "@/lib/budget-advice";

export type MonthlyGoalView = {
  amount: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  alertLevel: BudgetAlertLevel;
};

async function requireUserId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return user.id;
}

function monthBounds(when = new Date()) {
  const start = new Date(when.getFullYear(), when.getMonth(), 1);
  const end = new Date(when.getFullYear(), when.getMonth() + 1, 1);
  return { start, end };
}

export const getMonthlyGoal = cache(async (): Promise<MonthlyGoalView | null> => {
  const userId = await requireUserId();
  const goal = await prisma.monthlyGoal.findUnique({ where: { userId } });
  if (!goal) return null;

  const amount =
    typeof goal.amount === "number" ? goal.amount : goal.amount.toNumber();
  const { start, end } = monthBounds();
  const expenses = await prisma.expense.findMany({
    where: { userId, date: { gte: start, lt: end } },
    select: { amount: true },
  });
  const spent = expenses.reduce((sum, row) => {
    const value =
      typeof row.amount === "number" ? row.amount : row.amount.toNumber();
    return sum + value;
  }, 0);
  const remaining = amount - spent;
  const percentUsed = amount > 0 ? Math.round((spent / amount) * 100) : 0;

  return {
    amount,
    spent,
    remaining,
    percentUsed,
    alertLevel: budgetAlertLevel(spent, amount),
  };
});

const goalSchema = z.object({
  amount: z.coerce.number().positive("Goal must be greater than 0"),
});

export type GoalActionResult =
  | { success: true }
  | { success: false; error: string };

export async function upsertMonthlyGoal(
  formData: FormData,
): Promise<GoalActionResult> {
  const userId = await requireUserId();
  const parsed = goalSchema.safeParse({ amount: formData.get("amount") });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid amount",
    };
  }

  try {
    await prisma.monthlyGoal.upsert({
      where: { userId },
      create: { userId, amount: parsed.data.amount },
      update: { amount: parsed.data.amount },
    });
    revalidatePath("/dashboard");
    revalidatePath("/budgets");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Could not save goal",
    };
  }
}

export async function clearMonthlyGoal(): Promise<GoalActionResult> {
  const userId = await requireUserId();
  try {
    await prisma.monthlyGoal.deleteMany({ where: { userId } });
    revalidatePath("/dashboard");
    revalidatePath("/budgets");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Could not clear goal",
    };
  }
}
