/**
 * Receipt OCR assist — OpenAI Vision when keyed, else lightweight text/heuristic fallback.
 */

import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
} from "@/types/expense";
import { suggestCategory } from "@/lib/ai/suggest-category";

export type ReceiptOcrResult = {
  title: string;
  amount: number | null;
  category: ExpenseCategory;
  notes: string;
  source: "openai" | "heuristic";
  amountFound: boolean;
};

/** Coerce model / OCR values like 12.5, "12.50", "$12.50", "1,250.00" into a number. */
export function coerceAmount(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.round(value * 100) / 100;
  }
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  // Prefer last money-looking token (often the total on a receipt line).
  const moneyMatches = [
    ...trimmed.matchAll(/[$€£]?\s*(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2}|\d+)/g),
  ];
  const raw = moneyMatches.at(-1)?.[1] ?? trimmed.replace(/[^0-9.,]/g, "");
  if (!raw) return null;

  let normalized = raw;
  if (normalized.includes(",") && normalized.includes(".")) {
    // 1,250.00 → 1250.00  |  1.250,00 → 1250.00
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

function extractAmount(text: string): number | null {
  const patterns = [
    /(?:grand\s*total|amount\s*due|balance\s*due|total\s*due|total)[:\s]*[$€£]?\s*(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2}|\d+)/i,
    /[$€£]\s*(\d{1,3}(?:[.,]\d{3})*[.,]\d{2}|\d+[.,]\d{2})/,
    /\b(\d+[.,]\d{2})\b/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const value = coerceAmount(match[1]);
      if (value != null) return value;
    }
  }
  return null;
}

function extractTitle(text: string, fileName: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length >= 3 && line.length <= 80);
  const skip =
    /total|subtotal|tax|amount|date|receipt|thank|visa|mastercard|change/i;
  const candidate = lines.find(
    (line) => !skip.test(line) && !/^\d/.test(line),
  );
  if (candidate) return candidate.slice(0, 120);

  const fromFile = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
  return fromFile ? fromFile.slice(0, 120) : "Receipt expense";
}

function heuristicFromText(text: string, fileName: string): ReceiptOcrResult {
  const title = extractTitle(text, fileName);
  const amount = extractAmount(text);
  const category = suggestCategorySync(title + " " + text);
  return {
    title,
    amount,
    category,
    notes: text.trim() ? `OCR notes:\n${text.trim().slice(0, 400)}` : "",
    source: "heuristic",
    amountFound: amount != null,
  };
}

function suggestCategorySync(blob: string): ExpenseCategory {
  const lower = blob.toLowerCase();
  const map: Record<ExpenseCategory, string[]> = {
    Food: ["restaurant", "cafe", "grocery", "food", "pizza", "coffee", "meal"],
    Transport: ["uber", "taxi", "fuel", "gas", "parking", "transit"],
    Shopping: ["amazon", "store", "mall", "market", "retail"],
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

async function ocrWithOpenAI(
  base64: string,
  mimeType: string,
  fileName: string,
): Promise<ReceiptOcrResult | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You extract expense data from receipt images.
Return ONLY JSON with keys:
- title (string): merchant or main purchase name
- amount (number): the FINAL total paid / grand total as a JSON number (not a string). Prefer "Total", "Amount Due", or "Grand Total" over subtotal/tax.
- category (string): one of ${EXPENSE_CATEGORIES.join(", ")}
- notes (string): short optional notes
If the total is unclear, set amount to null.`,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Filename: ${fileName}. Read the receipt and fill title, TOTAL amount (number), category, and notes.`,
              },
              {
                type: "image_url",
                image_url: { url: `data:${mimeType};base64,${base64}` },
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) return null;

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content?.trim() ?? "";
    const parsed = JSON.parse(raw) as {
      title?: string;
      amount?: unknown;
      category?: string;
      notes?: string;
    };

    const category =
      EXPENSE_CATEGORIES.find(
        (c) => c.toLowerCase() === String(parsed.category ?? "").toLowerCase(),
      ) ?? (await suggestCategory(String(parsed.title ?? fileName)));

    const amount =
      coerceAmount(parsed.amount) ??
      extractAmount(
        [parsed.notes, parsed.title, raw].filter(Boolean).join("\n"),
      );

    return {
      title: (parsed.title || extractTitle("", fileName)).slice(0, 120),
      amount,
      category,
      notes: (parsed.notes ?? "").slice(0, 500),
      source: "openai",
      amountFound: amount != null,
    };
  } catch {
    return null;
  }
}

export async function parseReceiptImage(options: {
  buffer: Buffer;
  mimeType: string;
  fileName: string;
  textHint?: string;
}): Promise<ReceiptOcrResult> {
  const { buffer, mimeType, fileName, textHint } = options;
  const base64 = buffer.toString("base64");

  if (mimeType.startsWith("image/")) {
    const fromAi = await ocrWithOpenAI(base64, mimeType, fileName);
    if (fromAi) {
      if (!fromAi.amountFound) {
        fromAi.notes =
          `${fromAi.notes}\n(Could not read total amount — enter it manually.)`.trim();
      }
      return fromAi;
    }
  }

  const text =
    textHint ||
    (mimeType === "application/pdf"
      ? `PDF receipt ${fileName}`
      : fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));

  const heuristic = heuristicFromText(text, fileName);
  if (!heuristic.amountFound) {
    heuristic.notes =
      `${heuristic.notes}\n(Could not read amount — enter it manually. Clear image receipts work best with AI enabled.)`.trim();
  }
  return heuristic;
}
