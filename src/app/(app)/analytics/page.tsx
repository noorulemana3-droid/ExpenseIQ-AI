import { ExpenseCanvas } from "@/components/ExpenseCanvas";
import { getExpenses } from "@/app/actions/expenses";

/**
 * Analytics — HTML Canvas category chart (Task 4).
 */
export default async function AnalyticsPage() {
  const expenses = await getExpenses();

  return (
    <main className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-muted">
            Track your spending insights and financial trends.
          </p>
        </div>
      </div>

      <ExpenseCanvas expenses={expenses} />
    </main>
  );
}
