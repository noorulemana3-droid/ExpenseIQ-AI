/**
 * Simple AI category suggestion.
 * Prefers OpenAI when OPENAI_API_KEY is set; otherwise uses keyword matching.
 */

import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
} from "@/types/expense";

const KEYWORD_MAP: Record<ExpenseCategory, string[]> = {
  Food: [
    "pizza",
    "burger",
    "coffee",
    "restaurant",
    "lunch",
    "dinner",
    "breakfast",
    "grocery",
    "groceries",
    "food",
    "coke",
    "cafe",
    "snack",
    "meal",
  ],
  Transport: [
    "uber",
    "taxi",
    "bus",
    "train",
    "fuel",
    "gas",
    "petrol",
    "metro",
    "parking",
    "flight",
    "lyft",
  ],
  Shopping: [
    "amazon",
    "clothes",
    "shoes",
    "mall",
    "store",
    "shopping",
    "electronics",
  ],
  Bills: [
    "rent",
    "electricity",
    "water",
    "internet",
    "phone",
    "utility",
    "bill",
    "subscription",
    "insurance",
  ],
  Entertainment: [
    "movie",
    "netflix",
    "spotify",
    "game",
    "concert",
    "cinema",
    "party",
  ],
  Health: [
    "doctor",
    "pharmacy",
    "medicine",
    "hospital",
    "gym",
    "dental",
    "clinic",
  ],
  Travel: ["hotel", "airbnb", "vacation", "trip", "travel", "booking"],
  Education: [
    "course",
    "tuition",
    "book",
    "school",
    "university",
    "udemy",
    "class",
  ],
  Other: [],
};

function suggestWithKeywords(title: string): ExpenseCategory {
  const lower = title.toLowerCase();

  for (const category of EXPENSE_CATEGORIES) {
    if (category === "Other") continue;
    if (KEYWORD_MAP[category].some((word) => lower.includes(word))) {
      return category;
    }
  }

  return "Other";
}

async function suggestWithOpenAI(title: string): Promise<ExpenseCategory | null> {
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
        messages: [
          {
            role: "system",
            content: `Classify the expense title into exactly one category: ${EXPENSE_CATEGORIES.join(", ")}. Reply with only the category name.`,
          },
          { role: "user", content: title },
        ],
      }),
    });

    if (!response.ok) return null;

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content?.trim() ?? "";
    const match = EXPENSE_CATEGORIES.find(
      (c) => c.toLowerCase() === raw.toLowerCase(),
    );

    return match ?? null;
  } catch {
    return null;
  }
}

export async function suggestCategory(title: string): Promise<ExpenseCategory> {
  const trimmed = title.trim();
  if (!trimmed) return "Other";

  const fromAi = await suggestWithOpenAI(trimmed);
  if (fromAi) return fromAi;

  return suggestWithKeywords(trimmed);
}
