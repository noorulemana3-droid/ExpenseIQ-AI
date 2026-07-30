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
};

function extractAmount(text: string): number | null {
  const patterns = [
    /(?:total|amount|grand\s*total|balance\s*due)[:\s]*[$€£]?\s*(\d+[.,]\d{2})/i,
    /[$€£]\s*(\d+[.,]\d{2})/,
    /\b(\d+[.,]\d{2})\b/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const value = Number(match[1].replace(",", "."));
      if (Number.isFinite(value) && value > 0) return value;
    }
  }
  return null;
}

function extractTitle(text: string, fileName: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length >= 3 && line.length <= 80);
  const skip = /total|subtotal|tax|amount|date|receipt|thank|visa|mastercard|change/i;
  const candidate = lines.find((line) => !skip.test(line) && !/^\d/.test(line));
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
            content: `Extract expense fields from a receipt image. Return JSON with keys: title (string), amount (number or null), category (one of ${EXPENSE_CATEGORIES.join(", ")}), notes (short string).`,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Filename: ${fileName}. Extract merchant/title, total amount, best category, and short notes.`,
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
      amount?: number | null;
      category?: string;
      notes?: string;
    };

    const category =
      EXPENSE_CATEGORIES.find(
        (c) => c.toLowerCase() === String(parsed.category ?? "").toLowerCase(),
      ) ?? (await suggestCategory(String(parsed.title ?? fileName)));

    const amount =
      typeof parsed.amount === "number" && parsed.amount > 0
        ? parsed.amount
        : null;

    return {
      title: (parsed.title || extractTitle("", fileName)).slice(0, 120),
      amount,
      category,
      notes: (parsed.notes ?? "").slice(0, 500),
      source: "openai",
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

  const text =
    textHint ||
    (mimeType === "application/pdf"
      ? `PDF receipt ${fileName}`
      : fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));

  const heuristic = heuristicFromText(text, fileName);
  if (!heuristic.amount) {
    heuristic.notes =
      `${heuristic.notes}\n(Could not read amount — enter it manually.)`.trim();
  }
  return heuristic;
}
