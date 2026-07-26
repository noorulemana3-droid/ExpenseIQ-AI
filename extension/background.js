/**
 * background.js — Manifest V3 service worker.
 * Seeds default API settings for local development.
 */

chrome.runtime.onInstalled.addListener(function () {
  chrome.storage.local.get(["apiBaseUrl", "apiKey"], function (stored) {
    var updates = {};
    if (!stored.apiBaseUrl) updates.apiBaseUrl = "http://localhost:3000";
    if (!stored.apiKey) updates.apiKey = "expense-tracker-extension-dev";
    if (Object.keys(updates).length > 0) {
      chrome.storage.local.set(updates);
    }
  });
});
