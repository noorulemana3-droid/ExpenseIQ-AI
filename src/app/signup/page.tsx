import { SetupBanner } from "@/components/layout/SetupBanner";
import { SignupForm } from "@/components/auth/SignupForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function SignupPage() {
  const configured = isSupabaseConfigured();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      {!configured ? <SetupBanner className="mb-4" /> : null}
      <div className="glass-card rounded-2xl p-6 sm:p-8">
        <p className="font-display text-sm font-semibold tracking-wide text-accent-cyan">
          ExpenseIQ AI
        </p>
        <h1 className="font-display mt-1 text-2xl font-semibold tracking-tight">
          Create account
        </h1>
        <p className="mt-1 text-sm text-muted">
          Sign up to start tracking expenses smarter.
        </p>

        <div className="mt-4 rounded-xl border border-warning-border bg-warning-bg px-3 py-3 text-sm text-warning">
          <p className="font-semibold">Auth setup (required)</p>
          <ol className="mt-2 list-decimal space-y-1 pl-4 opacity-90">
            <li>
              Open Supabase → <strong>Authentication → Providers → Email</strong>
            </li>
            <li>
              Enable the <strong>Email</strong> provider (fixes “Email logins are
              disabled”)
            </li>
            <li>
              Open <strong>Authentication → Providers → User Signups</strong> and
              disable <strong>Confirm email</strong> so you can sign up without
              receiving mail
            </li>
            <li>Save, then try signup / login again</li>
          </ol>
        </div>

        <div className="mt-6">
          {configured ? (
            <SignupForm />
          ) : (
            <p className="text-sm text-muted">
              Configure Supabase in{" "}
              <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-xs">
                .env.local
              </code>{" "}
              before creating an account.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
