import { getBudgetsWithSpend } from "@/app/actions/budgets";
import { BudgetManager } from "@/components/budgets/BudgetManager";
import { PiggyBank } from "lucide-react";

export default async function BudgetsPage() {
  const budgets = await getBudgetsWithSpend();

  return (
    <main className="space-y-6 animate-fade-up">
      <div>
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent-cyan">
          <PiggyBank className="h-3.5 w-3.5" aria-hidden />
          ExpenseIQ AI Pro
        </p>
        <h1 className="font-display mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Budgets
        </h1>
        <p className="mt-1 text-sm text-muted">
          Set monthly category caps and get warned when spending crosses the
          line.
        </p>
      </div>
      <BudgetManager initialBudgets={budgets} />
    </main>
  );
}
