import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { broadcastExpenseChangeServer } from "@/lib/realtime-broadcast";
import { EXPENSE_CATEGORIES } from "@/types/expense";

/**
 * Chrome Extension + optional web clients:
 * POST /api/expenses — create an expense via Prisma, then broadcast Realtime.
 *
 * Auth for the extension uses EXTENSION_API_KEY (header: x-extension-key)
 * plus the signed-in web app's userId (from the dashboard).
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-extension-key",
};

const createSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  category: z.string().trim().min(1, "Category is required"),
  notes: z.string().trim().max(500).optional().nullable(),
  date: z.string().optional(),
  userId: z.string().uuid("A valid userId is required"),
});

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: corsHeaders });
}

function isAuthorized(request: Request): boolean {
  const expected = process.env.EXTENSION_API_KEY;
  if (!expected) return false;
  const provided = request.headers.get("x-extension-key");
  return Boolean(provided && provided === expected);
}

/** Preflight for chrome-extension:// origins */
export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

/** List expenses for a user (optional helper for demos). */
export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return json({ error: "Unauthorized extension key" }, 401);
  }

  const userId = new URL(request.url).searchParams.get("userId");
  if (!userId) {
    return json({ error: "userId query param is required" }, 400);
  }

  const expenses = await prisma.expense.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: 50,
  });

  return json({
    expenses: expenses.map((expense) => ({
      id: expense.id,
      title: expense.title,
      amount: Number(expense.amount),
      category: expense.category,
      date: expense.date.toISOString(),
      notes: expense.notes,
      receiptUrl: expense.receiptUrl ?? null,
      createdAt: expense.createdAt.toISOString(),
      updatedAt: expense.updatedAt.toISOString(),
    })),
  });
}

/** Create expense from the Chrome extension Quick Add popup. */
export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return json({ error: "Unauthorized extension key" }, 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      400,
    );
  }

  const { title, amount, category, notes, date, userId } = parsed.data;

  if (
    !EXPENSE_CATEGORIES.includes(
      category as (typeof EXPENSE_CATEGORIES)[number],
    )
  ) {
    return json({ error: "Invalid category" }, 400);
  }

  try {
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

    const expenseView = {
      id: created.id,
      title: created.title,
      amount: Number(created.amount),
      category: created.category,
      date: created.date.toISOString(),
      notes: created.notes,
      receiptUrl: created.receiptUrl ?? null,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };

    // Push to open dashboards (broadcast + postgres_changes when available)
    try {
      await broadcastExpenseChangeServer({
        action: "INSERT",
        userId,
        expense: expenseView,
      });
    } catch (broadcastError) {
      console.error("Realtime broadcast failed:", broadcastError);
    }

    return json({ success: true, expense: expenseView }, 201);
  } catch (error) {
    console.error("POST /api/expenses failed:", error);
    return json({ error: "Failed to save expense" }, 500);
  }
}
