import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Monitor,
  Puzzle,
  Smartphone,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Downloads | ExpenseIQ AI",
  description: "Get ExpenseIQ AI on Android, Desktop, and Chrome.",
};

/** Live web app — used as the universal desktop client (no install file). */
const DESKTOP_APP_URL = "https://expenseiq-ai-three.vercel.app";

const items = [
  {
    id: "android",
    title: "Android",
    description:
      "Install package with Expo Go steps. On a phone you can also open the live web app in Chrome.",
    href: "/api/download/android",
    icon: Smartphone,
    label: "Download Android ZIP",
    note: "Extract → read INSTALL.txt. Or open the live site on your phone browser.",
    mode: "download" as const,
  },
  {
    id: "desktop",
    title: "Desktop",
    description:
      "No installer needed. Opens ExpenseIQ AI in your browser on any Windows, Mac, or Linux PC — never blocked by Smart App Control.",
    href: DESKTOP_APP_URL,
    icon: Monitor,
    label: "Open Desktop App",
    note: "Works on every PC. Tip: in the browser use ⋮ → Cast / Install / Create shortcut for a desktop icon.",
    mode: "open" as const,
  },
  {
    id: "extension",
    title: "Chrome Extension",
    description:
      "Quick Add extension ZIP. Extract, then Load unpacked in Chrome.",
    href: "/api/download/extension",
    icon: Puzzle,
    label: "Download Extension ZIP",
    note: "Chrome → chrome://extensions → Developer mode → Load unpacked.",
    mode: "download" as const,
  },
] as const;

export default function DownloadsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <BrandLogo size="md" />
        <Link
          href="/dashboard"
          className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to app
        </Link>
      </div>

      <header className="animate-fade-up mb-8 space-y-2">
        <p className="text-sm font-semibold text-accent-cyan">Downloads</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Get ExpenseIQ AI
        </h1>
        <p className="max-w-2xl text-sm text-muted">
          Desktop opens instantly in the browser (no file to block). Android and
          Chrome Extension still download as ZIP packages.
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-3">
        {items.map((item) => {
          const isOpen = item.mode === "open";
          const Icon = isOpen ? ExternalLink : Download;
          return (
            <li
              key={item.id}
              className="glass-card flex flex-col p-5 animate-fade-up"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
                <item.icon className="h-5 w-5" aria-hidden />
              </div>
              <h2 className="font-display text-lg font-semibold">{item.title}</h2>
              <p className="mt-2 flex-1 text-sm text-muted">{item.description}</p>
              <p className="mt-3 text-xs text-muted/80">{item.note}</p>
              <a
                href={item.href}
                {...(isOpen
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="btn-primary mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                <Icon className="h-4 w-4" aria-hidden />
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>

      <section className="glass-card mt-8 p-5 text-sm text-muted animate-fade-up">
        <h2 className="font-display text-base font-semibold text-foreground">
          Why Desktop has no installer file
        </h2>
        <p className="mt-2">
          Windows <strong className="text-foreground">Smart App Control</strong>{" "}
          and SmartScreen block unsigned <code className="text-xs">.bat</code>,{" "}
          <code className="text-xs">.vbs</code>, and{" "}
          <code className="text-xs">.exe</code> files downloaded from the
          internet on many laptops. Opening the live web app never triggers that
          block and works the same on every PC.
        </p>
        <p className="mt-2">
          For a local Tauri window during development, run{" "}
          <code className="text-xs">npm run dev</code> then{" "}
          <code className="text-xs">cd apps/desktop &amp;&amp; npm run dev</code>{" "}
          on that machine (not from a Downloads ZIP).
        </p>
      </section>
    </main>
  );
}
