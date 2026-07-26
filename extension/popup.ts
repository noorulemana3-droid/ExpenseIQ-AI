/**
 * popup.ts — TypeScript source for the Quick Add popup logic.
 * Chrome loads popup.js (same behavior) via popup.html.
 *
 * Flow:
 * 1) Read settings from chrome.storage.local (API URL, key, userId)
 * 2) Validate form fields
 * 3) POST /api/expenses with x-extension-key
 * 4) Show success/error; dashboard picks up the expense via Realtime
 */

export type ExtensionSettings = {
  apiBaseUrl: string;
  apiKey: string;
  userId: string;
};

export type CreateExpensePayload = {
  title: string;
  amount: number;
  category: string;
  notes?: string;
  userId: string;
};

const DEFAULTS: ExtensionSettings = {
  apiBaseUrl: "http://localhost:3000",
  apiKey: "expense-tracker-extension-dev",
  userId: "",
};

function $(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el;
}

function setStatus(message: string, kind: "" | "ok" | "err" = "") {
  const status = $("status");
  status.textContent = message;
  status.className = kind ? `status ${kind}` : "status";
}

async function loadSettings(): Promise<ExtensionSettings> {
  const stored = await chrome.storage.local.get([
    "apiBaseUrl",
    "apiKey",
    "userId",
  ]);
  return {
    apiBaseUrl: String(stored.apiBaseUrl || DEFAULTS.apiBaseUrl),
    apiKey: String(stored.apiKey || DEFAULTS.apiKey),
    userId: String(stored.userId || DEFAULTS.userId),
  };
}

async function saveSettings(settings: ExtensionSettings): Promise<void> {
  await chrome.storage.local.set(settings);
}

function fillSettingsForm(settings: ExtensionSettings) {
  ($("apiBaseUrl") as HTMLInputElement).value = settings.apiBaseUrl;
  ($("apiKey") as HTMLInputElement).value = settings.apiKey;
  ($("userId") as HTMLInputElement).value = settings.userId;
}

function readSettingsForm(): ExtensionSettings {
  return {
    apiBaseUrl: ($("apiBaseUrl") as HTMLInputElement).value.trim() || DEFAULTS.apiBaseUrl,
    apiKey: ($("apiKey") as HTMLInputElement).value.trim(),
    userId: ($("userId") as HTMLInputElement).value.trim(),
  };
}

/**
 * API communication: POST JSON to the Next.js Route Handler.
 * Prisma writes to Supabase Postgres; the API also broadcasts Realtime.
 */
async function createExpense(
  settings: ExtensionSettings,
  payload: CreateExpensePayload,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const endpoint = `${settings.apiBaseUrl.replace(/\/$/, "")}/api/expenses`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-extension-key": settings.apiKey,
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      return { ok: false, error: data.error || `Request failed (${response.status})` };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Could not reach the API. Is npm run dev running?",
    };
  }
}

async function onSubmit(event: Event) {
  event.preventDefault();
  setStatus("");

  const settings = await loadSettings();
  if (!settings.apiKey || !settings.userId) {
    setStatus("Open Extension settings and save API key + User ID.", "err");
    return;
  }

  const title = ($("title") as HTMLInputElement).value.trim();
  const amountRaw = ($("amount") as HTMLInputElement).value;
  const category = ($("category") as HTMLSelectElement).value;
  const notes = ($("notes") as HTMLTextAreaElement).value.trim();
  const amount = Number(amountRaw);

  if (!title) {
    setStatus("Title is required.", "err");
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    setStatus("Enter a valid amount greater than 0.", "err");
    return;
  }

  const button = $("save-btn") as HTMLButtonElement;
  button.disabled = true;
  setStatus("Saving…");

  const result = await createExpense(settings, {
    title,
    amount,
    category,
    notes: notes || undefined,
    userId: settings.userId,
  });

  button.disabled = false;

  if (!result.ok) {
    setStatus(result.error, "err");
    return;
  }

  ($("expense-form") as HTMLFormElement).reset();
  ($("category") as HTMLSelectElement).value = "Other";
  setStatus("Expense saved. Check the live dashboard.", "ok");
}

document.addEventListener("DOMContentLoaded", async () => {
  const settings = await loadSettings();
  fillSettingsForm(settings);

  $("expense-form").addEventListener("submit", onSubmit);
  $("save-settings").addEventListener("click", async () => {
    const next = readSettingsForm();
    if (!next.apiKey || !next.userId) {
      setStatus("API key and User ID are required.", "err");
      return;
    }
    await saveSettings(next);
    setStatus("Settings saved.", "ok");
  });
});
