/** Shared expense types used by forms, actions, and UI. */

export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Travel",
  "Education",
  "Other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type ExpenseInput = {
  title: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD from <input type="date">
  notes?: string;
};

export type ExpenseView = {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  notes: string | null;
  receiptUrl?: string | null;
  createdAt: string;
  updatedAt: string;
};
