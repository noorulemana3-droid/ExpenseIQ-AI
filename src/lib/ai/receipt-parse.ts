/**
 * Pure receipt text parsing (safe for client + server).
 */

import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
} from "@/types/expense";

export type ParsedReceiptFields = {
  title: string;
  amount: number | null;
  category: ExpenseCategory;
  notes: string;
  amountFound: boolean;
};

/** Coerce values like 12.5, "12.50", "$12.50", "1,250.00" into a number. */
export function coerceAmount(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.round(value * 100) / 100;
  }
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const moneyMatches = [
    ...trimmed.matchAll(
      /[$€£]?\s*(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2}|\d+)/g,
    ),
  ];
  const raw =
    moneyMatches.at(-1)?.[1] ?? trimmed.replace(/[^0-9.,]/g, "");
  if (!raw) return null;

  let normalized = raw;
  if (normalized.includes(",") && normalized.includes(".")) {
    if (normalized.lastIndexOf(".") > normalized.lastIndexOf(",")) {
      normalized = normalized.replace(/,/g, "");
    } else {
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    }
  } else if (normalized.includes(",")) {
    normalized = normalized.replace(",", ".");
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return Math.round(parsed * 100) / 100;
}

export function extractAmountFromText(text: string): number | null {
  const patterns = [
    /(?:grand\s*total|amount\s*due|balance\s*due|total\s*due|total\s*amount|net\s*total|total)[:\s]*[$€£]?\s*(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2}|\d+)/gi,
    /[$€£]\s*(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2})/g,
    /\b(\d+[.,]\d{2})\b/g,
  ];

  const candidates: number[] = [];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      const value = coerceAmount(match[1]);
      if (value != null) candidates.push(value);
    }
  }

  if (candidates.length === 0) return null;
  // Prefer larger values that look like totals (not tiny line items like 0.15 tax).
  const sorted = [...candidates].sort((a, b) => b - a);
  return sorted[0] ?? null;
}

function extractTitle(text: string, fileName: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length >= 3 && line.length <= 80);
  const skip =
    /total|subtotal|tax|amount|date|receipt|thank|visa|mastercard|change|tel|phone|www|http/i;
  const candidate = lines.find(
    (line) => !skip.test(line) && !/^\d/.test(line) && /[a-zA-Z]/.test(line),
  );
  if (candidate) return candidate.slice(0, 120);

  const fromFile = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
  return fromFile ? fromFile.slice(0, 120) : "Receipt expense";
}

function suggestCategoryFromText(blob: string): ExpenseCategory {
  const lower = blob.toLowerCase();
  const map: Record<ExpenseCategory, string[]> = {
    Food: [
      "restaurant",
      "cafe",
      "grocery",
      "food",
      "pizza",
      "coffee",
      "meal",
      "burger",
      "kitchen",
    ],
    Transport: ["uber", "taxi", "fuel", "gas", "parking", "transit", "petrol"],
    Shopping: ["amazon", "store", "mall", "market", "retail", "mart"],
    Bills: ["utility", "electric", "internet", "phone", "rent", "invoice"],
    Entertainment: ["cinema", "movie", "netflix", "game", "ticket"],
    Health: ["pharmacy", "clinic", "hospital", "doctor", "dental"],
    Travel: ["hotel", "airbnb", "flight", "airline", "booking"],
    Education: ["tuition", "course", "school", "bookstore"],
    Other: [],
  };
  for (const category of EXPENSE_CATEGORIES) {
    if (category === "Other") continue;
    if (map[category].some((word) => lower.includes(word))) return category;
  }
  return "Other";
}

/** Parse OCR / plain text into expense form fields. */
export function parseReceiptFromText(
  text: string,
  fileName = "receipt",
): ParsedReceiptFields {
  const cleaned = text.replace(/\u0000/g, " ").trim();
  const title = extractTitle(cleaned, fileName);
  const amount = extractAmountFromText(cleaned);
  const category = suggestCategoryFromText(`${title}\n${cleaned}`);
  return {
    title,
    amount,
    category,
    notes: cleaned
      ? `Scanned from receipt:\n${cleaned.slice(0, 400)}`
      : "",
    amountFound: amount != null,
  };
}
