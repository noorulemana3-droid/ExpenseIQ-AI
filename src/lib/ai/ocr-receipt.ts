/**
 * Receipt OCR assist — OpenAI Vision when keyed, else text/heuristic fallback.
 */

import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
} from "@/types/expense";
import { suggestCategory } from "@/lib/ai/suggest-category";
import {
  coerceAmount,
  extractAmountFromText,
  parseReceiptFromText,
} from "@/lib/ai/receipt-parse";

export type ReceiptOcrResult = {
  title: string;
  amount: number | null;
  category: ExpenseCategory;
  notes: string;
  source: "openai" | "heuristic";
  amountFound: boolean;
};

async function ocrWithOpenAI(
  base64: string,
  mimeType: string,
  fileName: string,
): Promise<ReceiptOcrResult | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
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
- notes (string): one short sentence, no failure warnings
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
      extractAmountFromText(
        [parsed.notes, parsed.title, raw].filter(Boolean).join("\n"),
      );

    const amountFound = amount != null;
    const notes = (parsed.notes ?? "").slice(0, 500);

    return {
      title: (parsed.title || "Receipt expense").slice(0, 120),
      amount,
      category,
      notes: amountFound
        ? notes || "Scanned from receipt."
        : notes || "Amount unclear from receipt.",
      source: "openai",
      amountFound,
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
    if (fromAi) return fromAi;
  }

  // Prefer client-provided OCR text over filename heuristics
  const text = (textHint ?? "").trim();
  if (text) {
    const fromHint = parseReceiptFromText(text, fileName);
    return { ...fromHint, source: "heuristic" };
  }

  // No OCR text and no OpenAI → cannot invent an amount from filename alone
  return {
    title: "Receipt expense",
    amount: null,
    category: "Other",
    notes: "",
    source: "heuristic",
    amountFound: false,
  };
}
