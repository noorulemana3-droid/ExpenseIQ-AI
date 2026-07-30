"use server";

/**
 * Server Actions for monthly category budgets.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { createClient } from "@/lib/supabase/server";
import { EXPENSE_CATEGORIES } from "@/types/expense";
import {
  approachingAlertMessage,
  budgetAlertLevel,
  BUDGET_WARN_PERCENT,
  overBudgetAlertMessage,
  suggestionsForCategory,
  type BudgetAlertLevel,
} from "@/lib/budget-advice";

export type BudgetView = {
  id: string;
  category: string;
  monthlyLimit: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  overBudget: boolean;
  alertLevel: BudgetAlertLevel;
};

const budgetSchema = z.object({
  category: z
    .string()
    .refine(
      (value): value is (typeof EXPENSE_CATEGORIES)[number] =>
        (EXPENSE_CATEGORIES as readonly string[]).includes(value),
      "Invalid category",
    ),
  monthlyLimit: z.coerce.number().positive("Limit must be greater than 0"),
});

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

export const getBudgetsWithSpend = cache(async (): Promise<BudgetView[]> => {
  const userId = await requireUserId();
  const { start, end } = monthBounds();

  const [budgets, expenses] = await Promise.all([
    prisma.budget.findMany({
      where: { userId },
      orderBy: { category: "asc" },
    }),
    prisma.expense.findMany({
      where: {
        userId,
        date: { gte: start, lt: end },
      },
      select: { category: true, amount: true },
    }),
  ]);

  const spentByCategory = new Map<string, number>();
  for (const row of expenses) {
    const amount =
      typeof row.amount === "number" ? row.amount : row.amount.toNumber();
    spentByCategory.set(
      row.category,
      (spentByCategory.get(row.category) ?? 0) + amount,
    );
  }

  return budgets.map((budget) => {
    const monthlyLimit =
      typeof budget.monthlyLimit === "number"
        ? budget.monthlyLimit
        : budget.monthlyLimit.toNumber();
    const spent = spentByCategory.get(budget.category) ?? 0;
    const remaining = monthlyLimit - spent;
    const percentUsed =
      monthlyLimit > 0 ? Math.round((spent / monthlyLimit) * 100) : 0;
    return {
      id: budget.id,
      category: budget.category,
      monthlyLimit,
      spent,
      remaining,
      percentUsed,
      overBudget: spent > monthlyLimit,
      alertLevel: budgetAlertLevel(spent, monthlyLimit),
    };
  });
});

export type BudgetActionResult =
  | { success: true }
  | { success: false; error: string };

export async function upsertBudget(
  formData: FormData,
): Promise<BudgetActionResult> {
  const userId = await requireUserId();
  const parsed = budgetSchema.safeParse({
    category: formData.get("category"),
    monthlyLimit: formData.get("monthlyLimit"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  try {
    await prisma.budget.upsert({
      where: {
        userId_category: {
          userId,
          category: parsed.data.category,
        },
      },
      create: {
        userId,
        category: parsed.data.category,
        monthlyLimit: parsed.data.monthlyLimit,
      },
      update: {
        monthlyLimit: parsed.data.monthlyLimit,
      },
    });
    revalidatePath("/budgets");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Could not save budget",
    };
  }
}

export async function deleteBudget(id: string): Promise<BudgetActionResult> {
  const userId = await requireUserId();
  const existing = await prisma.budget.findFirst({ where: { id, userId } });
  if (!existing) {
    return { success: false, error: "Budget not found" };
  }

  try {
    await prisma.budget.delete({ where: { id } });
    revalidatePath("/budgets");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Could not delete budget",
    };
  }
}

/** Returns alert text when adding amount approaches or exceeds the cap. */
export async function getBudgetWarning(
  userId: string,
  category: string,
  amount: number,
  expenseDate: Date,
): Promise<{ level: BudgetAlertLevel; message: string } | null> {
  return getBudgetWarningForProjected({
    userId,
    category,
    expenseDate,
    nextAmount: amount,
    previous: null,
  });
}

/** Projected alert after create/update (optionally replacing a prior amount). */
export async function getBudgetWarningForProjected(options: {
  userId: string;
  category: string;
  expenseDate: Date;
  nextAmount: number;
  previous: { amount: number; date: Date } | null;
}): Promise<{ level: BudgetAlertLevel; message: string } | null> {
  const { userId, category, expenseDate, nextAmount, previous } = options;

  const budget = await prisma.budget.findUnique({
    where: { userId_category: { userId, category } },
  });
  if (!budget) return null;

  const limit =
    typeof budget.monthlyLimit === "number"
      ? budget.monthlyLimit
      : budget.monthlyLimit.toNumber();

  const start = new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 1);
  const end = new Date(expenseDate.getFullYear(), expenseDate.getMonth() + 1, 1);
  const monthRows = await prisma.expense.findMany({
    where: {
      userId,
      category,
      date: { gte: start, lt: end },
    },
    select: { amount: true },
  });
  let spent = monthRows.reduce((sum, row) => {
    const value =
      typeof row.amount === "number" ? row.amount : row.amount.toNumber();
    return sum + value;
  }, 0);

  if (
    previous &&
    previous.date >= start &&
    previous.date < end
  ) {
    spent -= previous.amount;
  }

  const projected = spent + nextAmount;
  const level = budgetAlertLevel(projected, limit);
  if (level === "ok") return null;

  if (level === "over") {
    const overBy = projected - limit;
    const tip = suggestionsForCategory(category, overBy)[0];
    return {
      level,
      message: `${overBudgetAlertMessage(category, projected, limit)} ${tip}`,
    };
  }

  const remaining = limit - projected;
  const percentUsed = Math.round((projected / limit) * 100);
  return {
    level,
    message: `${approachingAlertMessage(category, percentUsed, remaining)} Slow down on ${category} spends (alert at ${BUDGET_WARN_PERCENT}%).`,
  };
}
