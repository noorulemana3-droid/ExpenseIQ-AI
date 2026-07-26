import Link from "next/link";

type SetupBannerProps = {
  className?: string;
};

/** Shown when .env.local still has placeholder Supabase values. */
export function SetupBanner({ className = "" }: SetupBannerProps) {
  return (
    <div
      className={`rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-sm text-warning ${className}`}
    >
      <p className="font-semibold">Supabase is not configured yet</p>
      <p className="mt-1 opacity-90">
        Update{" "}
        <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-xs">
          .env.local
        </code>{" "}
        with your project URL, anon key, and{" "}
        <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-xs">
          DATABASE_URL
        </code>
        , then run{" "}
        <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-xs">
          npm run db:push
        </code>
        . See the README for steps.
      </p>
      <p className="mt-2">
        <Link href="/signup" className="font-medium underline">
          Signup
        </Link>{" "}
        ·{" "}
        <Link href="/login" className="font-medium underline">
          Login
        </Link>
      </p>
    </div>
  );
}
