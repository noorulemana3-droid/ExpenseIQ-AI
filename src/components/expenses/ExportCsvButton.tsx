"use client";

import { Download } from "lucide-react";

export function ExportCsvButton() {
  return (
    <a
      href="/api/expenses/export"
      className="btn-outline inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium"
    >
      <Download className="h-3.5 w-3.5" aria-hidden />
      Export CSV
    </a>
  );
}
