"use client";

/**
 * ExpenseCanvas — HTML Canvas bar chart.
 * Redraws only when data or size changes (rAF + ResizeObserver).
 */

import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  calculateCategoryTotals,
  drawCategoryBarChart,
  hasChartData,
} from "@/lib/chart";
import type { ExpenseView } from "@/types/expense";
import { RefreshCw } from "lucide-react";

type ExpenseCanvasProps = {
  expenses: ExpenseView[];
};

export function ExpenseCanvas({ expenses }: ExpenseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const totals = useMemo(
    () => calculateCategoryTotals(expenses),
    [expenses],
  );

  const scheduleDraw = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container || !hasChartData(totals)) return;

      const width = Math.max(container.clientWidth, 280);
      const height = Math.min(420, Math.max(280, Math.round(width * 0.55)));

      drawCategoryBarChart({
        canvas,
        totals,
        width,
        height,
      });
    });
  }, [totals]);

  useEffect(() => {
    scheduleDraw();
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [scheduleDraw]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", scheduleDraw);
      return () => window.removeEventListener("resize", scheduleDraw);
    }

    let timer: ReturnType<typeof setTimeout> | null = null;
    const observer = new ResizeObserver(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(scheduleDraw, 80);
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [scheduleDraw]);

  if (!hasChartData(totals)) {
    return (
      <div className="glass-card px-6 py-16 text-center">
        <p className="text-3xl" aria-hidden>
          📊
        </p>
        <p className="mt-3 font-display text-lg font-semibold text-foreground">
          No expense data available
        </p>
        <p className="mt-1 text-sm text-muted">
          Add expenses on the dashboard to see category totals here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass-card overflow-hidden p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold">
              Spending by Category
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              Total amount spent across different categories.
            </p>
          </div>
          <button
            type="button"
            onClick={scheduleDraw}
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            Refresh Chart
          </button>
        </div>

        <div ref={containerRef} className="overflow-hidden rounded-xl">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Bar chart of total expenses by category"
            className="mx-auto block max-w-full"
          />
        </div>

        <ul className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {totals.map((item) => (
            <li
              key={item.category}
              className="rounded-xl bg-surface-muted px-3 py-2.5 text-sm"
            >
              <span className="text-muted">{item.category}</span>
              <p className="font-amount font-semibold tabular-nums">
                {item.total.toLocaleString("en-US", {
                  style: "currency",
                  currency: "USD",
                })}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
