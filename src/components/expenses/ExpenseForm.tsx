"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import {
  createExpense,
  updateExpense,
  type ActionResult,
} from "@/app/actions/expenses";
import { broadcastExpenseChange } from "@/lib/supabase";
import { parseReceiptFromText } from "@/lib/ai/receipt-parse";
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
  const [receiptUrl, setReceiptUrl] = useState(expense?.receiptUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [suggesting, setSuggesting] = useState(false);
  const [scanning, setScanning] = useState(false);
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

  async function scanWithTesseract(file: File) {
    const Tesseract = (await import("tesseract.js")).default;
    const result = await Tesseract.recognize(file, "eng", {
      logger: () => undefined,
    });
    const text = result.data.text || "";
    return {
      text,
      fields: parseReceiptFromText(text, file.name),
    };
  }

  async function handleReceiptScan(file: File | null) {
    if (!file) return;
    setScanning(true);
    setSuggestionNote(null);
    setError(null);

    try {
      let titleValue = "";
      let amountValue: number | null = null;
      let categoryValue = "Other";
      let notesValue = "";
      let ocrText = "";
      let sourceLabel = "scan";

      // 1) On-device OCR for images
      if (file.type.startsWith("image/")) {
        try {
          setSuggestionNote("Reading receipt text…");
          const local = await scanWithTesseract(file);
          ocrText = local.text;
          titleValue = local.fields.title;
          amountValue = local.fields.amount;
          categoryValue = local.fields.category;
          notesValue = local.fields.notes;
          sourceLabel = "on-device OCR";

          if (titleValue) setTitle(titleValue);
          if (amountValue != null) setAmount(String(amountValue));
          if (categoryValue) setCategory(categoryValue);
          setNotes(notesValue);
        } catch {
          // Continue to API
        }
      }

      // 2) Server: OpenAI refine, or re-parse using client OCR text
      const body = new FormData();
      body.set("file", file);
      if (ocrText.trim()) body.set("ocrText", ocrText);

      const response = await fetch("/api/ai/ocr-receipt", {
        method: "POST",
        body,
      });
      const data = (await response.json()) as {
        error?: string;
        title?: string;
        amount?: number | null;
        category?: string;
        notes?: string;
        source?: string;
        amountFound?: boolean;
      };

      if (response.ok) {
        const apiAmount =
          data.amount != null && Number(data.amount) > 0
            ? Number(data.amount)
            : null;
        const apiIsAi = data.source === "openai";
        const apiHasAmount = apiAmount != null;

        // Only let AI overwrite; heuristic must not wipe good OCR results
        if (apiIsAi || (!amountValue && apiHasAmount)) {
          if (data.title && data.title.toLowerCase() !== "receipt") {
            titleValue = data.title;
            setTitle(data.title);
          }
          if (apiHasAmount) {
            amountValue = apiAmount;
            setAmount(String(apiAmount));
            sourceLabel = apiIsAi ? "AI" : sourceLabel;
          }
          if (data.category) {
            categoryValue = data.category;
            setCategory(data.category);
          }
          if (apiIsAi && data.notes != null) {
            notesValue = data.notes;
            setNotes(data.notes);
          } else if (!notesValue && data.notes) {
            notesValue = data.notes;
            setNotes(data.notes);
          }
        }
      } else if (amountValue == null && !titleValue) {
        setSuggestionNote(data.error || "Could not read receipt.");
        return;
      }

      // Final clean notes — never keep contradictory failure text if amount exists
      if (amountValue != null) {
        const cleanedNotes = notesValue
          .replace(/\(Could not read[^)]*\)/gi, "")
          .replace(/amount unclear[^\n]*/gi, "")
          .replace(/enter it manually[^\n]*/gi, "")
          .trim();
        notesValue = cleanedNotes || "Scanned from receipt.";
        setNotes(notesValue);
        setSuggestionNote(
          `Receipt scanned (${sourceLabel}) — amount ${amountValue} filled. Review, then save.`,
        );
      } else {
        setNotes("");
        setSuggestionNote(
          "Could not read the total from this receipt — please type the amount, then save.",
        );
      }
    } catch {
      setSuggestionNote("Could not read receipt.");
    } finally {
      setScanning(false);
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
    formData.set("receiptUrl", receiptUrl);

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

      const toast =
        result.budgetAlertLevel === "over"
          ? "budget-over"
          : result.budgetAlertLevel === "warning"
            ? "budget-warn"
            : mode === "create"
              ? "added"
              : "updated";

      window.location.assign(`/dashboard?toast=${toast}`);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
        <label htmlFor="receipt" className="mb-1.5 block text-sm font-medium">
          Scan receipt{" "}
          <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="receipt"
          type="file"
          accept="image/*,application/pdf"
          disabled={scanning}
          onChange={(e) => void handleReceiptScan(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
        />
        <p className="mt-1.5 text-xs text-muted">
          Clear JPG/PNG works best (up to 4MB). On-device OCR reads the{" "}
          <strong>total amount</strong>, merchant, and category — you can still
          edit before saving.
        </p>
        {scanning ? (
          <p className="mt-2 text-xs font-medium text-accent-cyan">
            Scanning receipt…
          </p>
        ) : null}
      </div>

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

      <div>
        <label
          htmlFor="receiptUrl"
          className="mb-1.5 block text-sm font-medium"
        >
          Receipt link{" "}
          <span className="font-normal text-muted">(optional URL)</span>
        </label>
        <input
          id="receiptUrl"
          name="receiptUrl"
          type="url"
          value={receiptUrl}
          onChange={(e) => setReceiptUrl(e.target.value)}
          placeholder="https://…"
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
          disabled={pending || scanning}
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
