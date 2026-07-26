/**
 * popup.js — runnable Manifest V3 popup script (compiled from popup.ts ideas).
 * Handles form validation, chrome.storage settings, and POST /api/expenses.
 */

const DEFAULTS = {
  apiBaseUrl: "http://localhost:3000",
  apiKey: "expense-tracker-extension-dev",
  userId: "",
};

function $(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error("Missing #" + id);
  return el;
}

function setStatus(message, kind) {
  const status = $("status");
  status.textContent = message;
  status.className = kind ? "status " + kind : "status";
}

async function loadSettings() {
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

async function saveSettings(settings) {
  await chrome.storage.local.set(settings);
}

function fillSettingsForm(settings) {
  $("apiBaseUrl").value = settings.apiBaseUrl;
  $("apiKey").value = settings.apiKey;
  $("userId").value = settings.userId;
}

function readSettingsForm() {
  return {
    apiBaseUrl: $("apiBaseUrl").value.trim() || DEFAULTS.apiBaseUrl,
    apiKey: $("apiKey").value.trim(),
    userId: $("userId").value.trim(),
  };
}

/** Send expense to Next.js API → Prisma → Supabase (+ Realtime broadcast). */
async function createExpense(settings, payload) {
  const endpoint =
    settings.apiBaseUrl.replace(/\/$/, "") + "/api/expenses";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-extension-key": settings.apiKey,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      return {
        ok: false,
        error: data.error || "Request failed (" + response.status + ")",
      };
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: "Could not reach the API. Is npm run dev running?",
    };
  }
}

async function onSubmit(event) {
  event.preventDefault();
  setStatus("");

  const settings = await loadSettings();
  if (!settings.apiKey || !settings.userId) {
    setStatus("Open Extension settings and save API key + User ID.", "err");
    return;
  }

  const title = $("title").value.trim();
  const amount = Number($("amount").value);
  const category = $("category").value;
  const notes = $("notes").value.trim();

  if (!title) {
    setStatus("Title is required.", "err");
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    setStatus("Enter a valid amount greater than 0.", "err");
    return;
  }

  const button = $("save-btn");
  button.disabled = true;
  setStatus("Saving…");

  const result = await createExpense(settings, {
    title: title,
    amount: amount,
    category: category,
    notes: notes || undefined,
    userId: settings.userId,
  });

  button.disabled = false;

  if (!result.ok) {
    setStatus(result.error, "err");
    return;
  }

  $("expense-form").reset();
  $("category").value = "Other";
  setStatus("Expense saved. Check the live dashboard.", "ok");
}

document.addEventListener("DOMContentLoaded", async function () {
  const settings = await loadSettings();
  fillSettingsForm(settings);

  $("expense-form").addEventListener("submit", onSubmit);
  $("save-settings").addEventListener("click", async function () {
    const next = readSettingsForm();
    if (!next.apiKey || !next.userId) {
      setStatus("API key and User ID are required.", "err");
      return;
    }
    await saveSettings(next);
    setStatus("Settings saved.", "ok");
  });
});
