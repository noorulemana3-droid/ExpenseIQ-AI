import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/expenses/export
 * CSV download of the signed-in user's expenses.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const expenses = await prisma.expense.findMany({
    where: { userId: user.id },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  const header = [
    "id",
    "title",
    "amount",
    "category",
    "date",
    "notes",
    "receiptUrl",
    "createdAt",
  ];

  const rows = expenses.map((expense) => {
    const amount =
      typeof expense.amount === "number"
        ? expense.amount
        : expense.amount.toNumber();
    return [
      expense.id,
      csvEscape(expense.title),
      amount.toFixed(2),
      csvEscape(expense.category),
      expense.date.toISOString().slice(0, 10),
      csvEscape(expense.notes ?? ""),
      csvEscape(expense.receiptUrl ?? ""),
      expense.createdAt.toISOString(),
    ].join(",");
  });

  const csv = [header.join(","), ...rows].join("\n");
  const filename = `expenseiq-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
