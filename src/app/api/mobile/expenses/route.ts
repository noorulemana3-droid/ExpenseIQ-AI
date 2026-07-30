import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getUserIdFromBearer } from "@/lib/mobile-auth";
import { broadcastExpenseChangeServer } from "@/lib/realtime-broadcast";
import { EXPENSE_CATEGORIES } from "@/types/expense";

/**
 * Mobile API (React Native / Expo)
 * GET  /api/mobile/expenses — list current user's expenses
 * POST /api/mobile/expenses — create expense
 *
 * Auth: Authorization: Bearer <supabase_access_token>
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const createSchema = z.object({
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

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(request: Request) {
  const userId = await getUserIdFromBearer(request);
  if (!userId) return json({ error: "Unauthorized" }, 401);

  const expenses = await prisma.expense.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return json({ expenses: expenses.map(toView) });
}

export async function POST(request: Request) {
  const userId = await getUserIdFromBearer(request);
  if (!userId) return json({ error: "Unauthorized" }, 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const parsed = createSchema.safeParse(body);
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

  const created = await prisma.expense.create({
    data: {
      title,
      amount,
      category,
      notes: notes || null,
      date: date ? new Date(date) : new Date(),
      userId,
    },
  });

  const expense = toView(created);

  try {
    await broadcastExpenseChangeServer({
      action: "INSERT",
      userId,
      expense,
    });
  } catch (error) {
    console.error("Mobile create broadcast failed:", error);
  }

  return json({ expense }, 201);
}
