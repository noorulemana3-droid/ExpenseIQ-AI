"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();

    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/update-password")}`,
        },
      );

      if (resetError) {
        setError(resetError.message);
        setLoading(false);
        return;
      }

      setMessage(
        "If an account exists for that email, we sent a password reset link. Check your inbox (and spam).",
      );
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reset email.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-sm font-medium text-[#A0AEC0]"
        >
          Email address
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A0AEC0]"
            aria-hidden
          />
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Enter your email"
            className="w-full rounded-xl border border-white/10 bg-[#050811]/80 py-3 pl-11 pr-3 text-sm text-white placeholder:text-[#64748b] outline-none transition focus:border-[#0061FF] focus:ring-2 focus:ring-[#0061FF]/35"
          />
        </div>
      </div>

      {error ? (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      {message ? (
        <p className="rounded-lg border border-[#0061FF]/35 bg-[#0061FF]/10 px-3 py-2 text-sm text-[#00D4FF]">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-gradient-to-r from-[#0061FF] to-[#00A3FF] px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(0,97,255,0.45)] transition hover:brightness-110 disabled:opacity-60"
      >
        {loading ? "Sending…" : "Send reset link"}
      </button>

      <p className="text-center text-sm text-[#A0AEC0]">
        Remembered it?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#00D4FF] hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
