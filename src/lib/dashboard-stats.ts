/**
 * Dashboard stats derived from expense list (real data only).
 */

import type { ExpenseView } from "@/types/expense";
import { calculateCategoryTotals } from "@/lib/chart";

export type DailySpend = { day: number; label: string; total: number };

export function filterMonthExpenses(
  expenses: ExpenseView[],
  when = new Date(),
): ExpenseView[] {
  return expenses.filter((item) => {
    const d = new Date(item.date);
    return (
      d.getMonth() === when.getMonth() && d.getFullYear() === when.getFullYear()
    );
  });
}

export function filterPrevMonthExpenses(
  expenses: ExpenseView[],
  when = new Date(),
): ExpenseView[] {
  const prev = new Date(when.getFullYear(), when.getMonth() - 1, 1);
  return filterMonthExpenses(expenses, prev);
}

export function sumAmounts(expenses: ExpenseView[]): number {
  return expenses.reduce((sum, item) => sum + item.amount, 0);
}

export function buildDailySpendSeries(
  monthExpenses: ExpenseView[],
  when = new Date(),
): DailySpend[] {
  const daysInMonth = new Date(when.getFullYear(), when.getMonth() + 1, 0).getDate();
  const byDay = new Map<number, number>();
  for (let d = 1; d <= daysInMonth; d += 1) byDay.set(d, 0);

  for (const item of monthExpenses) {
    const day = new Date(item.date).getDate();
    byDay.set(day, (byDay.get(day) ?? 0) + item.amount);
  }

  return Array.from(byDay.entries()).map(([day, total]) => ({
    day,
    label: String(day),
    total,
  }));
}

export function topCategory(expenses: ExpenseView[]): {
  category: string;
  total: number;
  share: number;
} | null {
  const totals = calculateCategoryTotals(expenses).filter((t) => t.total > 0);
  if (totals.length === 0) return null;
  const sorted = [...totals].sort((a, b) => b.total - a.total);
  const best = sorted[0];
  const all = totals.reduce((s, t) => s + t.total, 0);
  return {
    category: best.category,
    total: best.total,
    share: all > 0 ? Math.round((best.total / all) * 100) : 0,
  };
}

export function buildAiInsight(
  monthExpenses: ExpenseView[],
  prevMonthExpenses: ExpenseView[],
): string {
  return buildInsightCards(monthExpenses, prevMonthExpenses)[0] ??
    "Add a few expenses to unlock AI spending insights for this month.";
}

export function buildInsightCards(
  monthExpenses: ExpenseView[],
  prevMonthExpenses: ExpenseView[],
): string[] {
  const cards: string[] = [];
  const currentTop = topCategory(monthExpenses);

  if (!currentTop) {
    return [
      "Add a few expenses to unlock AI spending insights for this month.",
    ];
  }

  const prevTotals = calculateCategoryTotals(prevMonthExpenses);
  const prevSame = prevTotals.find((t) => t.category === currentTop.category);
  const prevAmount = prevSame?.total ?? 0;

  if (prevAmount <= 0) {
    cards.push(
      `${currentTop.category} is your top category this month (${currentTop.share}% of spending). Consider setting a budget for it.`,
    );
  } else {
    const delta = ((currentTop.total - prevAmount) / prevAmount) * 100;
    const abs = Math.abs(Math.round(delta));
    if (delta > 5) {
      cards.push(
        `You spent ${abs}% more on ${currentTop.category} compared to last month. Consider setting a budget for this category.`,
      );
    } else if (delta < -5) {
      cards.push(
        `Nice work — ${currentTop.category} spending is down ${abs}% vs last month.`,
      );
    } else {
      cards.push(
        `${currentTop.category} is steady vs last month and makes up ${currentTop.share}% of this month’s spending.`,
      );
    }
  }

  const monthTotal = sumAmounts(monthExpenses);
  const prevTotal = sumAmounts(prevMonthExpenses);
  if (prevTotal > 0) {
    const totalDelta = Math.round(((monthTotal - prevTotal) / prevTotal) * 100);
    if (Math.abs(totalDelta) >= 5) {
      cards.push(
        totalDelta > 0
          ? `Overall spending is up ${Math.abs(totalDelta)}% vs last month.`
          : `Overall spending is down ${Math.abs(totalDelta)}% vs last month — keep it up.`,
      );
    }
  }

  const dayOfMonth = new Date().getDate();
  if (monthExpenses.length >= 3) {
    cards.push(
      `You’ve logged ${monthExpenses.length} expenses this month (~${formatRough(
        monthTotal / Math.max(dayOfMonth, 1),
      )}/day on average).`,
    );
  }

  return cards.slice(0, 3);
}

function formatRough(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function monthRangeLabel(when = new Date()): string {
  const start = new Date(when.getFullYear(), when.getMonth(), 1);
  const end = new Date(when.getFullYear(), when.getMonth() + 1, 0);
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}
