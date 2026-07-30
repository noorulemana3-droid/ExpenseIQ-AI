/** Shared expense types for web + mobile (Task 6). */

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

export type ExpenseInput = {
  title: string;
  amount: number;
  category: string;
  date?: string;
  notes?: string;
};
