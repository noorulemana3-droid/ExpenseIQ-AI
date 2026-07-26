import { notFound } from "next/navigation";
import { getExpenseById } from "@/app/actions/expenses";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";

type EditExpensePageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditExpensePage({ params }: EditExpensePageProps) {
  const { id } = await params;
  const expense = await getExpenseById(id);

  if (!expense) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Edit expense</h1>
        <p className="mt-1 text-sm text-muted">Update the details below.</p>
      </div>
      <div className="surface-panel rounded-2xl p-5 sm:p-6">
        <ExpenseForm mode="edit" expense={expense} />
      </div>
    </main>
  );
}
