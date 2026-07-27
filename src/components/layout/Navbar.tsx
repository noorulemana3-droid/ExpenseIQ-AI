"use client";

/**
 * App navbar with Lucide icons, active state, and Next.js prefetch for fast
 * Dashboard ↔ Analytics navigation.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Download, LayoutDashboard, LogOut } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

type NavbarProps = {
  email?: string | null;
};

function NavItem({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      prefetch
      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition ${
        active
          ? "bg-accent-soft text-accent-ink shadow-sm"
          : "text-muted hover:bg-accent-soft/60 hover:text-accent-ink"
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden />
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}

function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium disabled:opacity-60"
    >
      <LogOut className="h-4 w-4" aria-hidden />
      <span className="hidden sm:inline">
        {loading ? "Signing out…" : "Log out"}
      </span>
    </button>
  );
}

export function Navbar({ email }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 sm:gap-5">
          <Link href="/dashboard" prefetch className="shrink-0">
            <BrandLogo size="sm" />
          </Link>
          <nav className="flex items-center gap-1">
            <NavItem
              href="/dashboard"
              label="Dashboard"
              icon={LayoutDashboard}
            />
            <NavItem href="/analytics" label="Analytics" icon={BarChart3} />
            <NavItem href="/downloads" label="Downloads" icon={Download} />
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {email ? (
            <span className="hidden max-w-[160px] truncate font-mono text-xs text-muted md:inline">
              {email}
            </span>
          ) : null}
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
