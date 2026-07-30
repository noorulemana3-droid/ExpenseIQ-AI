import { ExpenseForm } from "@/components/expenses/ExpenseForm";

export default function NewExpensePage() {
  return (
    <main className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Add expense</h1>
        <p className="mt-1 text-sm text-muted">
          Scan a receipt or use “Suggest category” after typing a title for a
          quick AI hint.
        </p>
      </div>
      <div className="surface-panel rounded-2xl p-5 sm:p-6">
        <ExpenseForm mode="create" />
      </div>
    </main>
  );
}
