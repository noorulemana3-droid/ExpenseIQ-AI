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
      /[$€£]?\s*(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2}|\d+(?:\.\d+)?)/g,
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
  } else if ((normalized.match(/,/g) || []).length === 1) {
    normalized = normalized.replace(",", ".");
  } else {
    normalized = normalized.replace(/,/g, "");
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  // Ignore absurd OCR junk / phone-like numbers
  if (parsed > 1_000_000) return null;
  return Math.round(parsed * 100) / 100;
}

type AmountHit = { value: number; score: number; index: number };

function scoreAmountCandidate(
  value: number,
  contextLine: string,
  globalIndex: number,
  textLength: number,
): number {
  let score = 0;
  const line = contextLine.toLowerCase();

  if (
    /grand\s*total|amount\s*due|balance\s*due|total\s*due|total\s*amount|net\s*total|payable|paid/.test(
      line,
    )
  ) {
    score += 40;
  } else if (/\btotal\b/.test(line) && !/sub\s*total|subtotal/.test(line)) {
    score += 30;
  } else if (/sub\s*total|subtotal/.test(line)) {
    score += 5;
  }

  if (/[$€£]/.test(contextLine)) score += 8;
  if (/\d+[.,]\d{2}\b/.test(contextLine)) score += 12; // money-like decimals
  if (value >= 1 && value < 100_000) score += 4;

  // Prefer amounts appearing later on the receipt (totals usually at bottom)
  score += Math.round((globalIndex / Math.max(textLength, 1)) * 10);

  // Penalize tax/change/qty noise
  if (/\btax\b|\bvat\b|\bgst\b|\bchange\b|\bqty\b|\bquantity\b/.test(line)) {
    score -= 15;
  }
  if (value < 0.5) score -= 10;
  if (/^\d{10,}$/.test(String(Math.trunc(value)))) score -= 50;

  return score;
}

/** Pick the most likely TOTAL from OCR text. */
export function extractAmountFromText(text: string): number | null {
  const lines = text.split(/\r?\n/);
  const hits: AmountHit[] = [];

  const labeled =
    /(?:grand\s*total|amount\s*due|balance\s*due|total\s*due|total\s*amount|net\s*total|amount\s*payable|total(?:\s*paid)?|payable)[:\s#-]*[$€£]?\s*(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2}|\d+(?:\.\d+)?)/gi;
  const money =
    /[$€£]\s*(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2})/g;
  const decimal = /\b(\d{1,6}[.,]\d{2})\b/g;

  let cursor = 0;
  for (const line of lines) {
    const patterns = [labeled, money, decimal];
    for (const pattern of patterns) {
      pattern.lastIndex = 0;
      for (const match of line.matchAll(pattern)) {
        const value = coerceAmount(match[1]);
        if (value == null) continue;
        const index = cursor + (match.index ?? 0);
        hits.push({
          value,
          index,
          score: scoreAmountCandidate(value, line, index, text.length),
        });
      }
    }
    cursor += line.length + 1;
  }

  if (hits.length === 0) return null;

  hits.sort((a, b) => b.score - a.score || b.index - a.index);
  return hits[0]?.value ?? null;
}

function extractTitle(text: string, fileName: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length >= 3 && line.length <= 80);

  const skip =
    /total|subtotal|tax|amount|date|receipt|thank|visa|mastercard|change|tel|phone|www|http|invoice|cash|card|qty|quantity|item/i;

  const candidate = lines.find(
    (line) =>
      !skip.test(line) &&
      !/^\d/.test(line) &&
      /[a-zA-Z]{3,}/.test(line) &&
      line.toLowerCase() !== "receipt",
  );
  if (candidate) return candidate.slice(0, 120);

  const fromFile = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
  if (fromFile && fromFile.toLowerCase() !== "receipt") {
    return fromFile.slice(0, 120);
  }
  return "Receipt expense";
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
      "bakery",
      "diner",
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

function buildCleanNotes(text: string, amountFound: boolean): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned || cleaned.toLowerCase() === "receipt") {
    return amountFound ? "Scanned from receipt." : "";
  }
  // Keep a short snippet only — never the failure banner here
  const snippet = cleaned.slice(0, 220);
  return amountFound
    ? `Scanned from receipt. ${snippet}`
    : `Scanned text (amount unclear): ${snippet}`;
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
  const amountFound = amount != null;
  return {
    title,
    amount,
    category,
    notes: buildCleanNotes(cleaned, amountFound),
    amountFound,
  };
}
