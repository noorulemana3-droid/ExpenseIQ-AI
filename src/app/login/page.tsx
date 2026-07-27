import { BrandLogo } from "@/components/BrandLogo";
import { SetupBanner } from "@/components/layout/SetupBanner";
import { LoginForm } from "@/components/auth/LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Check, UserRound } from "lucide-react";

const features = [
  "AI-powered categorization",
  "Real-time insights",
  "Secure & private",
  "Access anywhere",
] as const;

export default function LoginPage() {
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

      <div className="relative mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
        {/* Left — branding */}
        <section className="relative hidden flex-col justify-between p-10 lg:flex xl:p-14">
          <div className="relative z-10">
            <BrandLogo size="lg" />
            <p className="mt-3 text-sm text-[#A0AEC0]">
              Smart Expense Tracking. Everywhere.
            </p>
          </div>

          <div className="relative z-10 animate-fade-up space-y-10">
            <h1 className="font-display max-w-lg text-5xl font-semibold leading-[1.1] tracking-tight text-white xl:text-6xl">
              Track smarter.
              <br />
              <span className="text-[#00D4FF]">Spend better.</span>
            </h1>

            <ul className="space-y-4">
              {features.map((label) => (
                <li key={label} className="flex items-center gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0061FF] text-white shadow-[0_0_16px_rgba(0,97,255,0.55)]">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  <span className="text-base font-medium text-white/95">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Glowing line chart */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 opacity-90" aria-hidden>
            <svg
              className="h-full w-full"
              viewBox="0 0 640 160"
              preserveAspectRatio="none"
              fill="none"
            >
              <defs>
                <linearGradient id="loginStroke" x1="0" y1="0" x2="640" y2="0">
                  <stop stopColor="#0061FF" stopOpacity="0.2" />
                  <stop offset="0.55" stopColor="#0061FF" />
                  <stop offset="1" stopColor="#00D4FF" />
                </linearGradient>
                <linearGradient id="loginFill" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#0061FF" stopOpacity="0.25" />
                  <stop offset="1" stopColor="#0061FF" stopOpacity="0" />
                </linearGradient>
                <filter id="loginGlow" x="-20%" y="-40%" width="140%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* soft grid */}
              {Array.from({ length: 6 }).map((_, i) => (
                <line
                  key={i}
                  x1="0"
                  x2="640"
                  y1={20 + i * 24}
                  y2={20 + i * 24}
                  stroke="rgba(148,163,184,0.08)"
                />
              ))}
              <path
                d="M0 130 C90 128 110 95 170 88 C240 78 260 118 330 95 C400 72 430 40 520 48 C580 52 610 28 640 22 L640 160 L0 160 Z"
                fill="url(#loginFill)"
              />
              <path
                d="M0 130 C90 128 110 95 170 88 C240 78 260 118 330 95 C400 72 430 40 520 48 C580 52 610 28 640 22"
                stroke="url(#loginStroke)"
                strokeWidth="3.5"
                strokeLinecap="round"
                filter="url(#loginGlow)"
              />
              <circle cx="640" cy="22" r="5" fill="#fff" filter="url(#loginGlow)" />
              <circle cx="640" cy="22" r="10" fill="#00D4FF" opacity="0.35" />
            </svg>
          </div>
        </section>

        {/* Right — form */}
        <section className="relative z-10 flex flex-col justify-center px-4 py-12 sm:px-10">
          {!configured ? <SetupBanner className="mb-4" /> : null}

          <div className="mx-auto w-full max-w-[420px] animate-fade-up rounded-3xl border border-[#0061FF]/35 bg-[#0B1224]/75 p-7 shadow-[0_0_60px_rgba(0,97,255,0.18)] backdrop-blur-xl sm:p-9">
            <div className="mb-6 lg:hidden">
              <BrandLogo size="md" />
            </div>

            <div className="mb-7 text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#0061FF] text-[#00D4FF] shadow-[0_0_24px_rgba(0,97,255,0.35)]">
                <UserRound className="h-7 w-7" aria-hidden />
              </span>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-[#A0AEC0]">
                Sign in to your ExpenseIQ AI account
              </p>
            </div>

            {configured ? (
              <LoginForm />
            ) : (
              <p className="text-sm text-muted">
                Add Supabase keys to{" "}
                <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-xs">
                  .env.local
                </code>{" "}
                then restart{" "}
                <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-xs">
                  npm run dev
                </code>
                .
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
