"use client";

import { useState } from "react";

/** Shows the signed-in user id so the Chrome extension can be configured. */
export function ExtensionSetupHint({ userId }: { userId: string }) {
  const [copied, setCopied] = useState(false);

  async function copyId() {
    try {
      await navigator.clipboard.writeText(userId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="glass-card px-4 py-3 text-sm">
      <p className="font-medium text-foreground">Chrome extension setup</p>
      <p className="mt-1 text-muted">
        Paste this User ID into the ExpenseIQ AI extension popup.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <code className="max-w-full truncate rounded bg-surface-muted px-2 py-1 font-mono text-xs">
          {userId}
        </code>
        <button
          type="button"
          onClick={copyId}
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"
        >
          {copied ? "Copied" : "Copy User ID"}
        </button>
      </div>
    </div>
  );
}
