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

const DESKTOP_APP_URL = "https://expenseiq-ai-three.vercel.app";

const items = [
  {
    id: "android",
    title: "Android",
    description:
      "Download the Android package to install ExpenseIQ AI on your Android device.",
    href: "/api/download/android",
    icon: Smartphone,
    label: "Download Android ZIP",
    mode: "download" as const,
    featured: false,
  },
  {
    id: "desktop",
    title: "Desktop",
    description: "Open the desktop app for the best experience on your computer.",
    href: DESKTOP_APP_URL,
    icon: Monitor,
    label: "Open Desktop App",
    mode: "open" as const,
    featured: true,
  },
  {
    id: "extension",
    title: "Chrome Extension",
    description:
      "Download the Chrome extension package to enhance browsing and expense tracking.",
    href: "/api/download/extension",
    icon: Puzzle,
    label: "Download Extension ZIP",
    mode: "download" as const,
    featured: false,
  },
] as const;

export default function DownloadsPage() {
  return (
    <main className="downloads-mesh relative min-h-screen px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 flex flex-wrap items-center justify-between gap-4">
          <BrandLogo size="md" />
          <Link
            href="/dashboard"
            className="btn-outline inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to app
          </Link>
        </div>

        <header className="animate-fade-up mx-auto mb-12 max-w-2xl text-center">
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Get ExpenseIQ <span className="text-accent-cyan">AI</span>
          </h1>
          <p className="mt-3 text-sm text-muted sm:text-base">
            Download the right package and start managing expenses smarter with
            AI.
          </p>
        </header>

        <ul className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-3">
          {items.map((item) => {
            const isOpen = item.mode === "open";
            const ActionIcon = isOpen ? ExternalLink : Download;
            return (
              <li
                key={item.id}
                className={`glass-card flex flex-col items-center p-7 text-center animate-fade-up ${
                  item.featured ? "card-featured sm:scale-[1.03]" : ""
                }`}
              >
                <div className="glow-icon mb-5">
                  <item.icon className="h-6 w-6" aria-hidden />
                </div>
                <h2 className="font-display text-xl font-semibold">{item.title}</h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
                <a
                  href={item.href}
                  {...(isOpen
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
                    item.featured ? "btn-primary" : "btn-outline"
                  }`}
                >
                  <ActionIcon className="h-4 w-4" aria-hidden />
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
