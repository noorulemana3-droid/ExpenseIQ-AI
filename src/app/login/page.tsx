import { BrandLogo } from "@/components/BrandLogo";
import { SetupBanner } from "@/components/layout/SetupBanner";
import { LoginForm } from "@/components/auth/LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function LoginPage() {
  const configured = isSupabaseConfigured();

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
      {/* Left — brand / illustration */}
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-card/40 p-10 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background:
              "radial-gradient(ellipse at 30% 20%, rgba(99,102,241,0.35), transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(6,182,212,0.2), transparent 45%)",
          }}
        />
        <div className="relative z-10">
          <BrandLogo size="lg" />
          <p className="mt-3 text-sm text-muted">
            Smart Expense Tracking. Everywhere.
          </p>
        </div>
        <div className="relative z-10 animate-fade-up space-y-6">
          <h1 className="font-display max-w-md text-4xl font-semibold leading-tight tracking-tight">
            Track smarter.
            <br />
            <span className="bg-gradient-to-r from-accent via-accent-secondary to-accent-cyan bg-clip-text text-transparent">
              Spend better.
            </span>
          </h1>
          <ul className="space-y-3 text-sm text-muted">
            <li className="flex items-center gap-3">
              <span className="text-lg">💼</span> Web, Android & Desktop
            </li>
            <li className="flex items-center gap-3">
              <span className="text-lg">✨</span> AI category suggestions
            </li>
            <li className="flex items-center gap-3">
              <span className="text-lg">📡</span> Realtime sync everywhere
            </li>
          </ul>
        </div>
        <p className="relative z-10 text-xs text-muted">
          ExpenseIQ AI · Internship project
        </p>
      </section>

      {/* Right — form */}
      <section className="flex flex-col justify-center px-4 py-12 sm:px-10">
        {!configured ? <SetupBanner className="mb-4" /> : null}
        <div className="glass-card mx-auto w-full max-w-md p-6 animate-fade-up sm:p-8">
          <div className="mb-6 lg:hidden">
            <BrandLogo size="md" />
            <p className="mt-2 text-sm text-muted">
              Smart Expense Tracking. Everywhere.
            </p>
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-muted">
            Sign in with your Supabase account.
          </p>

          <div className="mt-4 rounded-xl border border-warning-border bg-warning-bg px-3 py-3 text-sm text-warning">
            <p className="font-semibold">Email login disabled?</p>
            <p className="mt-1 opacity-90">
              Supabase → Authentication → Providers → Email: enable Email.
              Then Providers → User Signups: turn off Confirm email.
            </p>
          </div>

          <div className="mt-6">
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
        </div>
      </section>
    </main>
  );
}
