import Link from "next/link";
import { BrainCircuit, Sparkles } from "lucide-react";

type AiInsightCardProps = {
  insights: string[];
};

export function AiInsightCard({ insights }: AiInsightCardProps) {
  const list = insights.length > 0 ? insights : ["No insights yet."];

  return (
    <div className="stat-card relative flex h-full flex-col overflow-hidden p-5">
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full opacity-40"
        style={{
          background:
            "radial-gradient(circle, rgba(59,130,246,0.45), transparent 70%)",
        }}
      />
      <div className="relative z-10 flex items-center gap-2 text-accent-cyan">
        <Sparkles className="h-4 w-4" aria-hidden />
        <p className="text-xs font-semibold uppercase tracking-wide">
          AI Insights
        </p>
      </div>
      <div className="relative z-10 mt-4 flex flex-1 flex-col justify-between gap-4">
        <ul className="space-y-3">
          {list.map((insight) => (
            <li
              key={insight}
              className="rounded-xl border border-border/60 bg-surface-muted/30 px-3 py-2 text-sm leading-relaxed text-foreground/95"
            >
              {insight}
            </li>
          ))}
        </ul>
        <div className="flex items-end justify-between gap-3">
          <Link
            href="/analytics"
            className="btn-outline inline-flex rounded-xl px-3 py-2 text-xs font-semibold"
          >
            View Analytics
          </Link>
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent shadow-[0_0_30px_rgba(59,130,246,0.35)]">
            <BrainCircuit className="h-7 w-7" aria-hidden />
          </span>
        </div>
      </div>
    </div>
  );
}
