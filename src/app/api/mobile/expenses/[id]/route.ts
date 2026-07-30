import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getUserIdFromBearer } from "@/lib/mobile-auth";
import { broadcastExpenseChangeServer } from "@/lib/realtime-broadcast";
import { EXPENSE_CATEGORIES } from "@/types/expense";

/**
 * Mobile API — update / delete a single expense.
 * PUT    /api/mobile/expenses/[id]
 * DELETE /api/mobile/expenses/[id]
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const updateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  amount: z.coerce.number().positive(),
  category: z.string().trim().min(1),
  notes: z.string().trim().max(500).optional().nullable(),
  date: z.string().optional(),
});

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: corsHeaders });
}

function toView(expense: {
  id: string;
  title: string;
  amount: { toNumber(): number } | number;
  category: string;
  date: Date;
  notes: string | null;
  receiptUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: expense.id,
    title: expense.title,
    amount:
      typeof expense.amount === "number"
        ? expense.amount
        : expense.amount.toNumber(),
    category: expense.category,
    date: expense.date.toISOString(),
    notes: expense.notes,
    receiptUrl: expense.receiptUrl ?? null,
    createdAt: expense.createdAt.toISOString(),
    updatedAt: expense.updatedAt.toISOString(),
  };
}

type RouteContext = { params: Promise<{ id: string }> };

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function PUT(request: Request, context: RouteContext) {
  const userId = await getUserIdFromBearer(request);
  if (!userId) return json({ error: "Unauthorized" }, 401);

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      400,
    );
  }

  const { title, amount, category, notes, date } = parsed.data;
  if (
    !EXPENSE_CATEGORIES.includes(
      category as (typeof EXPENSE_CATEGORIES)[number],
    )
  ) {
    return json({ error: "Invalid category" }, 400);
  }

  const existing = await prisma.expense.findFirst({
    where: { id, userId },
  });
  if (!existing) return json({ error: "Expense not found" }, 404);

  const updated = await prisma.expense.update({
    where: { id },
    data: {
      title,
      amount,
      category,
      notes: notes || null,
      date: date ? new Date(date) : existing.date,
    },
  });

  const expense = toView(updated);

  try {
    await broadcastExpenseChangeServer({
      action: "UPDATE",
      userId,
      expense,
    });
  } catch (error) {
    console.error("Mobile update broadcast failed:", error);
  }

  return json({ expense });
}

export async function DELETE(request: Request, context: RouteContext) {
  const userId = await getUserIdFromBearer(request);
  if (!userId) return json({ error: "Unauthorized" }, 401);

  const { id } = await context.params;

  const existing = await prisma.expense.findFirst({
    where: { id, userId },
  });
  if (!existing) return json({ error: "Expense not found" }, 404);

  await prisma.expense.delete({ where: { id } });

  try {
    await broadcastExpenseChangeServer({
      action: "DELETE",
      userId,
      expenseId: id,
    });
  } catch (error) {
    console.error("Mobile delete broadcast failed:", error);
  }

  return json({ success: true });
}
