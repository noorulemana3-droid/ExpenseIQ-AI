import Link from "next/link";
import {
  CalendarRange,
  Plus,
  RefreshCw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { AiInsightCard } from "@/components/AiInsightCard";
import { ProDashboardExtras } from "@/components/budgets/ProDashboardExtras";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import { ExportCsvButton } from "@/components/expenses/ExportCsvButton";
import { ExtensionSetupHint } from "@/components/ExtensionSetupHint";
import { SpendingOverviewChart } from "@/components/SpendingOverviewChart";
import { getBudgetsWithSpend } from "@/app/actions/budgets";
import { getExpenses } from "@/app/actions/expenses";
import { getMonthlyGoal } from "@/app/actions/goals";
import {
  buildDailySpendSeries,
  buildInsightCards,
  filterMonthExpenses,
  filterPrevMonthExpenses,
  monthRangeLabel,
  sumAmounts,
  topCategory,
} from "@/lib/dashboard-stats";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/utils/format";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [expenses, budgets, monthlyGoal] = await Promise.all([
    getExpenses(),
    getBudgetsWithSpend(),
    getMonthlyGoal(),
  ]);
  const now = new Date();
  const monthExpenses = filterMonthExpenses(expenses, now);
  const prevMonthExpenses = filterPrevMonthExpenses(expenses, now);
  const monthTotal = sumAmounts(monthExpenses);
  const prevMonthTotal = sumAmounts(prevMonthExpenses);
  const monthDelta =
    prevMonthTotal > 0
      ? Math.round(((monthTotal - prevMonthTotal) / prevMonthTotal) * 100)
      : null;

  const dayOfMonth = now.getDate();
  const avgPerDay = monthTotal / Math.max(dayOfMonth, 1);
  const top = topCategory(monthExpenses);
  const series = buildDailySpendSeries(monthExpenses, now);
  const insights = buildInsightCards(monthExpenses, prevMonthExpenses);
  const rangeLabel = monthRangeLabel(now);

  const firstName =
    user.email?.split("@")[0]?.replace(/[._0-9]+/g, " ").trim() || "there";

  return (
    <main className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome back,{" "}
            <span className="capitalize">{firstName}</span>
            <span aria-hidden> 👋</span>
          </h1>
          <p className="mt-1 text-sm text-muted">
            Here&apos;s what&apos;s happening with your finances today.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="btn-outline inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted">
            <CalendarRange className="h-3.5 w-3.5" aria-hidden />
            {rangeLabel}
          </span>
          <ExportCsvButton />
          <Link
            href="/expenses/new"
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Add Expense
          </Link>
        </div>
      </div>

      <ProDashboardExtras
        budgets={budgets}
        monthlyGoal={monthlyGoal}
        userId={user.id}
        stats={
          <>
            <div className="stat-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-muted">
                    Total Spent This Month
                  </p>
                  <p className="font-amount mt-2 text-2xl font-semibold">
                    {formatCurrency(monthTotal)}
                  </p>
                  <p
                    className={`mt-2 inline-flex items-center gap-1 text-xs font-semibold ${
                      monthDelta != null && monthDelta > 0
                        ? "text-danger"
                        : "text-success"
                    }`}
                  >
                    {monthDelta == null ? (
                      "No prior month to compare"
                    ) : (
                      <>
                        {monthDelta > 0 ? (
                          <TrendingUp className="h-3.5 w-3.5" aria-hidden />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" aria-hidden />
                        )}
                        {Math.abs(monthDelta)}% vs last month
                      </>
                    )}
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Wallet className="h-5 w-5" aria-hidden />
                </span>
              </div>
            </div>

            <div className="stat-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-muted">Transactions</p>
                  <p className="font-amount mt-2 text-2xl font-semibold">
                    {monthExpenses.length}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-warning">
                    {expenses.length} total logged
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-warning">
                  <RefreshCw className="h-5 w-5" aria-hidden />
                </span>
              </div>
            </div>

            <div className="stat-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-muted">
                    Average per Day
                  </p>
                  <p className="font-amount mt-2 text-2xl font-semibold">
                    {formatCurrency(avgPerDay)}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-success">
                    Based on {dayOfMonth} day{dayOfMonth === 1 ? "" : "s"} so
                    far
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-success">
                  <TrendingUp className="h-5 w-5" aria-hidden />
                </span>
              </div>
            </div>

            <div className="stat-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-muted">Top Category</p>
                  <p className="mt-2 text-2xl font-semibold">
                    {top?.category ?? "—"}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-accent-cyan">
                    {top
                      ? `${formatCurrency(top.total)} (${top.share}%)`
                      : "No data yet"}
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-cyan">
                  <ShoppingBag className="h-5 w-5" aria-hidden />
                </span>
              </div>
            </div>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SpendingOverviewChart series={series} monthLabel={rangeLabel} />
        </div>
        <div className="lg:col-span-2">
          <AiInsightCard insights={insights} />
        </div>
      </div>

      <ExtensionSetupHint userId={user.id} />
      <ExpenseList
        initialExpenses={expenses}
        userId={user.id}
        variant="desktop"
      />
    </main>
  );
}
