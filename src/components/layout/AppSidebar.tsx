"use client";

/**
 * App sidebar — premium dark shell matching ExpenseIQ mockups.
 * Click the bottom-left user chip to open Log out.
 */

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ChevronUp,
  Download,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Rocket,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { UpgradeNowButton } from "@/components/layout/UpgradeNowButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { createClient } from "@/lib/supabase/client";
import { clearProUnlock } from "@/lib/pro-unlock";
import { useProUnlocked } from "@/hooks/useProUnlocked";
import { useEffect, useRef, useState } from "react";

type AppSidebarProps = {
  email?: string | null;
  userId?: string | null;
};

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/budgets", label: "Budgets", icon: PiggyBank },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/downloads", label: "Downloads", icon: Download },
] as const;

function initials(email?: string | null) {
  if (!email) return "EQ";
  const name = email.split("@")[0] ?? "EQ";
  return name.slice(0, 2).toUpperCase();
}

function displayName(email?: string | null) {
  if (!email) return "User";
  return email.split("@")[0]?.replace(/[._0-9]+/g, " ").trim() || "User";
}

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") {
    return (
      pathname.startsWith("/dashboard") || pathname.startsWith("/expenses")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function UserMenu({
  email,
  userId,
  compact = false,
}: {
  email?: string | null;
  userId?: string | null;
  compact?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDocClick(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function handleLogout() {
    setLoading(true);
    clearProUnlock(userId);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`flex w-full items-center gap-3 rounded-xl bg-surface-muted px-3 py-2.5 text-left transition hover:bg-accent-soft/60 ${
          compact ? "max-w-[11rem]" : ""
        }`}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xs font-bold text-white">
          {initials(email)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold capitalize text-foreground">
            {displayName(email)}
          </p>
          <p className="truncate text-xs text-muted">
            {email ?? "Premium User"}
          </p>
        </div>
        <ChevronUp
          className={`h-4 w-4 shrink-0 text-muted transition ${
            open ? "" : "rotate-180"
          }`}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute bottom-[calc(100%+0.5rem)] left-0 z-50 w-full min-w-[12rem] overflow-hidden rounded-xl border border-border bg-card shadow-[0_12px_40px_rgba(0,0,0,0.25)]"
        >
          <div className="border-b border-border px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Account
            </p>
            <p className="truncate text-sm text-foreground">{email}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={loading}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-sm font-medium text-danger transition hover:bg-danger-soft disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            {loading ? "Signing out…" : "Log out"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function AppSidebar({ email, userId }: AppSidebarProps) {
  const pathname = usePathname();
  const proUnlocked = useProUnlocked(userId);

  return (
    <aside className="flex w-full flex-col border-b border-border bg-[var(--sidebar-bg)] backdrop-blur-xl lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between gap-3 px-4 py-5 lg:px-5">
        <Link href="/dashboard" prefetch className="shrink-0">
          <BrandLogo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="lg:hidden">
            <UserMenu email={email} userId={userId} compact />
          </div>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:px-3 lg:pb-0">
        {nav
          .filter((item) => item.href !== "/budgets" || proUnlocked)
          .map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                active
                  ? "nav-active"
                  : "text-muted hover:bg-accent-soft/50 hover:text-accent-ink"
              }`}
            >
              <item.icon className="h-4 w-4" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden space-y-3 p-4 lg:block">
        <div className="glass-card space-y-3 p-4">
          <div className="flex items-center gap-2 text-accent-cyan">
            <Rocket className="h-4 w-4" aria-hidden />
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
          </div>
          <p className="text-sm font-semibold text-foreground">
            {proUnlocked ? "Pro unlocked" : "Upgrade to Pro"}
          </p>
          <p className="text-xs leading-relaxed text-muted">
            {proUnlocked
              ? "Budget alerts and monthly goals are live on your dashboard."
              : "Set category budgets and get alerts before you overspend."}
          </p>
          <UpgradeNowButton userId={userId} />
        </div>

        <UserMenu email={email} userId={userId} />
      </div>
    </aside>
  );
}
