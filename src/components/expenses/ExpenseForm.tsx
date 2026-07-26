"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import {
  createExpense,
  updateExpense,
  type ActionResult,
} from "@/app/actions/expenses";
import { broadcastExpenseChange } from "@/lib/supabase";
import { EXPENSE_CATEGORIES, type ExpenseView } from "@/types/expense";
import { toDateInputValue } from "@/utils/format";

type ExpenseFormProps = {
  mode: "create" | "edit";
  expense?: ExpenseView;
};

export function ExpenseForm({ mode, expense }: ExpenseFormProps) {
  const [title, setTitle] = useState(expense?.title ?? "");
  const [amount, setAmount] = useState(
    expense ? String(expense.amount) : "",
  );
  const [category, setCategory] = useState(expense?.category ?? "Other");
  const [date, setDate] = useState(
    expense ? toDateInputValue(expense.date) : toDateInputValue(new Date()),
  );
  const [notes, setNotes] = useState(expense?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [suggesting, setSuggesting] = useState(false);
  const [suggestionNote, setSuggestionNote] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function handleSuggestCategory() {
    if (!title.trim()) {
      setSuggestionNote("Enter a title first.");
      return;
    }

    setSuggesting(true);
    setSuggestionNote(null);

    try {
      const response = await fetch("/api/ai/suggest-category", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });

      if (!response.ok) {
        setSuggestionNote("Could not suggest a category.");
        return;
      }

      const data = (await response.json()) as { category: string };
      setCategory(data.category);
      setSuggestionNote(`Suggested: ${data.category}`);
    } catch {
      setSuggestionNote("Could not suggest a category.");
    } finally {
      setSuggesting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.set("title", title);
    formData.set("amount", amount);
    formData.set("category", category);
    formData.set("date", date);
    formData.set("notes", notes);

    startTransition(async () => {
      let result: ActionResult;

      if (mode === "create") {
        result = await createExpense(formData);
      } else if (expense) {
        result = await updateExpense(expense.id, formData);
      } else {
        setError("Missing expense.");
        return;
      }

      if (!result.success) {
        setError(result.error);
        return;
      }

      try {
        await broadcastExpenseChange({
          action: result.action,
          userId: result.userId,
          expense: result.expense,
          expenseId: result.expenseId,
        });
      } catch (broadcastError) {
        console.error("Realtime broadcast failed:", broadcastError);
      }

      window.location.assign(
        mode === "create"
          ? "/dashboard?toast=added"
          : "/dashboard?toast=updated",
      );
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-medium">
          Title
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g. Pizza and Coke"
            className="w-full rounded-xl input-field px-3 py-2.5 text-sm"
          />
          <button
            type="button"
            onClick={handleSuggestCategory}
            disabled={suggesting}
            className="btn-secondary shrink-0 rounded-xl px-3 py-2.5 text-sm font-medium text-accent-ink disabled:opacity-60"
          >
            {suggesting ? "Suggesting…" : "Suggest category"}
          </button>
        </div>
        {suggestionNote ? (
          <p className="mt-1.5 text-xs text-muted">{suggestionNote}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="amount" className="mb-1.5 block text-sm font-medium">
            Amount
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="w-full rounded-lg input-field px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="mb-1.5 block text-sm font-medium"
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg input-field px-3 py-2.5 text-sm"
          >
            {EXPENSE_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="date" className="mb-1.5 block text-sm font-medium">
          Date
        </label>
        <input
          id="date"
          name="date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="w-full rounded-lg input-field px-3 py-2.5 text-sm"
        />
      </div>

      <div>
        <label htmlFor="notes" className="mb-1.5 block text-sm font-medium">
          Notes <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-lg input-field px-3 py-2.5 text-sm"
        />
      </div>

      {error ? (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={pending}
          className="btn-primary rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {pending
            ? "Saving…"
            : mode === "create"
              ? "Add expense"
              : "Save changes"}
        </button>
        <Link
          href="/dashboard"
          className="rounded-lg border border-border bg-card-elevated px-4 py-2.5 text-sm font-medium transition hover:bg-surface-muted"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
