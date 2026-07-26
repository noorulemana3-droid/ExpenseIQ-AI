import { ExpenseList } from "@/components/expenses/ExpenseList";
import { ExtensionSetupHint } from "@/components/ExtensionSetupHint";
import { getExpenses } from "@/app/actions/expenses";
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

  const expenses = await getExpenses();
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const now = new Date();
  const monthTotal = expenses
    .filter((item) => {
      const d = new Date(item.date);
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    })
    .reduce((sum, item) => sum + item.amount, 0);

  const firstName =
    user.email?.split("@")[0]?.replace(/[._]/g, " ") ?? "there";

  return (
    <main className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Welcome back,{" "}
          <span className="capitalize text-accent-cyan">{firstName}</span>
        </h1>
        <p className="mt-1 text-sm text-muted">
          Smart Expense Tracking. Everywhere. — live updates across devices.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="glass-card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Total expenses
          </p>
          <p className="font-amount mt-2 text-2xl font-semibold text-foreground">
            {formatCurrency(total)}
          </p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            This month
          </p>
          <p className="font-amount mt-2 text-2xl font-semibold text-foreground">
            {formatCurrency(monthTotal)}
          </p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Transactions
          </p>
          <p className="font-amount mt-2 text-2xl font-semibold text-foreground">
            {expenses.length}
          </p>
        </div>
      </div>

      <ExtensionSetupHint userId={user.id} />
      <ExpenseList initialExpenses={expenses} userId={user.id} />
    </main>
  );
}
