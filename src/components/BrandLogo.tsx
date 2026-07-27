/** Shared brand mark — ExpenseIQ AI (chart + trend). */

import { BarChart3, TrendingUp } from "lucide-react";

type BrandLogoProps = {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
};

const box = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-14 w-14",
};

const iconSize = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-7 w-7",
};

export function BrandLogo({
  size = "md",
  showWordmark = true,
  className = "",
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className={`brand-mark relative ${box[size]}`} aria-hidden>
        <BarChart3
          className={`${iconSize[size]} text-white`}
          strokeWidth={2.25}
        />
        <TrendingUp
          className="absolute -right-1 -top-1 h-3 w-3 text-accent-cyan"
          strokeWidth={2.5}
        />
      </span>
      {showWordmark ? (
        <span className="font-display font-semibold tracking-tight text-foreground">
          ExpenseIQ <span className="text-accent-cyan">AI</span>
        </span>
      ) : null}
    </span>
  );
}
