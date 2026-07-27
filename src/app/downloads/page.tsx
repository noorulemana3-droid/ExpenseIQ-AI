import type { Metadata } from "next";
import Link from "next/link";
import { Download, Monitor, Smartphone, Puzzle, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Downloads | ExpenseIQ AI",
  description: "Download ExpenseIQ AI for Android, Desktop, and Chrome.",
};

const downloads = [
  {
    title: "Android APK",
    description:
      "Install ExpenseIQ AI on Android. Placeholder until EAS/Expo release build is attached.",
    href: "/downloads/ExpenseIQ-AI-Android-PLACEHOLDER.txt",
    icon: Smartphone,
    label: "Download Android placeholder",
    note: "Replace with ExpenseIQ-AI.apk for final submission.",
  },
  {
    title: "Desktop Application",
    description:
      "Windows desktop shell (Tauri). Placeholder until tauri build artifact is attached.",
    href: "/downloads/ExpenseIQ-AI-Desktop-PLACEHOLDER.txt",
    icon: Monitor,
    label: "Download Desktop placeholder",
    note: "Replace with ExpenseIQ-AI-Setup.exe after npm run build in apps/desktop.",
  },
  {
    title: "Chrome Extension",
    description:
      "Quick Add extension ZIP — load unpacked after extracting, or use the zip for distribution.",
    href: "/downloads/ExpenseIQ-AI-Extension.zip",
    icon: Puzzle,
    label: "Download Chrome Extension ZIP",
    note: "Chrome → Extensions → Developer mode → Load unpacked (extracted folder).",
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
        <p className="text-sm font-semibold text-accent-cyan">Task 7 · Distribution</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Downloads
        </h1>
        <p className="max-w-2xl text-sm text-muted">
          Get ExpenseIQ AI on every platform. Android and Desktop use placeholders
          until release builds are attached; the Chrome Extension ZIP is ready to
          download now.
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-3">
        {downloads.map((item) => (
          <li key={item.title} className="glass-card flex flex-col p-5 animate-fade-up">
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
              <item.icon className="h-5 w-5" aria-hidden />
            </div>
            <h2 className="font-display text-lg font-semibold">{item.title}</h2>
            <p className="mt-2 flex-1 text-sm text-muted">{item.description}</p>
            <p className="mt-3 text-xs text-muted/80">{item.note}</p>
            <a
              href={item.href}
              download
              className="btn-primary mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              <Download className="h-4 w-4" aria-hidden />
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
