/**
 * background.ts — Manifest V3 service worker (typed source).
 * Keeps the extension lightweight; no alarms / push notifications.
 * Chrome loads background.js as the service_worker.
 */

chrome.runtime.onInstalled.addListener(() => {
  // Seed defaults once so the popup works out of the box for local demos.
  chrome.storage.local.get(["apiBaseUrl", "apiKey"], (stored) => {
    const updates: Record<string, string> = {};
    if (!stored.apiBaseUrl) updates.apiBaseUrl = "http://localhost:3000";
    if (!stored.apiKey) updates.apiKey = "expense-tracker-extension-dev";
    if (Object.keys(updates).length > 0) {
      chrome.storage.local.set(updates);
    }
  });
});
