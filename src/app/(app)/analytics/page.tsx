import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { getExpenses } from "@/app/actions/expenses";
import { ExpenseCanvas } from "@/components/ExpenseCanvas";

/**
 * Analytics — HTML Canvas category chart (Task 4).
 * Prefetch from Navbar makes this feel instant on repeat visits.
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
            Category spending visualized with the HTML Canvas API.
          </p>
        </div>
        <Link
          href="/dashboard"
          prefetch
          className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium"
        >
          <LayoutDashboard className="h-4 w-4" aria-hidden />
          Dashboard
        </Link>
      </div>

      <ExpenseCanvas expenses={expenses} />
    </main>
  );
}
