import { BrandLogo } from "@/components/BrandLogo";
import { SetupBanner } from "@/components/layout/SetupBanner";
import { UpdatePasswordForm } from "@/components/auth/UpdatePasswordForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LockKeyhole } from "lucide-react";

export default function UpdatePasswordPage() {
  const configured = isSupabaseConfigured();

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050811]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 15% 20%, rgba(0,97,255,0.28), transparent 55%), radial-gradient(ellipse 50% 40% at 85% 70%, rgba(0,212,255,0.12), transparent 50%)",
        }}
      />

      <div className="relative z-10 flex min-h-screen flex-col justify-center px-4 py-12 sm:px-10">
        {!configured ? <SetupBanner className="mb-4" /> : null}

        <div className="mx-auto w-full max-w-[420px] animate-fade-up rounded-3xl border border-[#0061FF]/35 bg-[#0B1224]/75 p-7 shadow-[0_0_60px_rgba(0,97,255,0.18)] backdrop-blur-xl sm:p-9">
          <div className="mb-6">
            <BrandLogo size="md" />
          </div>

          <div className="mb-7 text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#0061FF] text-[#00D4FF] shadow-[0_0_24px_rgba(0,97,255,0.35)]">
              <LockKeyhole className="h-7 w-7" aria-hidden />
            </span>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
              Set a new password
            </h1>
            <p className="mt-2 text-sm text-[#A0AEC0]">
              Choose a new password for your ExpenseIQ AI account
            </p>
          </div>

          {configured ? (
            <UpdatePasswordForm />
          ) : (
            <p className="text-sm text-muted">
              Configure Supabase in{" "}
              <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-xs">
                .env.local
              </code>{" "}
              first.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
