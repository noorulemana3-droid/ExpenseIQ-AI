/**
 * lib/chart.ts
 * ------------
 * Pure helpers for expense analytics + HTML Canvas bar-chart drawing.
 * No third-party chart libraries — only the browser Canvas 2D API.
 */

import { EXPENSE_CATEGORIES } from "@/types/expense";
import type { ExpenseView } from "@/types/expense";

/** One bar in the category chart. */
export type CategoryTotal = {
  category: string;
  total: number;
};

/** Categories shown on the Analytics chart (assignment set + Other). */
export const CHART_CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Other",
] as const;

/**
 * Sum expense amounts by chart category.
 * Health / Travel / Education roll into "Other" to match the assignment list.
 */
export function calculateCategoryTotals(
  expenses: ExpenseView[],
): CategoryTotal[] {
  const totals = new Map<string, number>();
  for (const category of CHART_CATEGORIES) {
    totals.set(category, 0);
  }

  for (const expense of expenses) {
    const key = CHART_CATEGORIES.includes(
      expense.category as (typeof CHART_CATEGORIES)[number],
    )
      ? expense.category
      : "Other";
    totals.set(key, (totals.get(key) ?? 0) + expense.amount);
  }

  return CHART_CATEGORIES.map((category) => ({
    category,
    total: totals.get(category) ?? 0,
  }));
}

export function hasChartData(totals: CategoryTotal[]): boolean {
  return totals.some((item) => item.total > 0);
}

export type DrawBarChartOptions = {
  canvas: HTMLCanvasElement;
  totals: CategoryTotal[];
  /** CSS pixel size of the drawing surface (before devicePixelRatio). */
  width: number;
  height: number;
};

/**
 * Draw a responsive bar chart onto a <canvas> using the Canvas 2D API.
 *
 * Canvas concepts used:
 * - getContext("2d") → drawing context
 * - clearRect / fillRect → clear surface and paint bars
 * - beginPath / moveTo / lineTo / stroke → axes
 * - fillText → category labels and amounts
 * - devicePixelRatio scaling → sharp rendering on retina screens
 */
export function drawCategoryBarChart({
  canvas,
  totals,
  width,
  height,
}: DrawBarChartOptions): void {
  const context = canvas.getContext("2d");
  if (!context) return;

  const dpr = window.devicePixelRatio || 1;

  // Backing store size in physical pixels; CSS size stays in layout pixels.
  canvas.width = Math.max(1, Math.floor(width * dpr));
  canvas.height = Math.max(1, Math.floor(height * dpr));
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  // Scale all subsequent draw calls into CSS pixel coordinates.
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);

  // Chart padding (leaves room for labels)
  const padding = { top: 28, right: 20, bottom: 56, left: 56 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Soft background matching ExpenseIQ dark theme
  context.fillStyle = "#0b1224";
  context.fillRect(0, 0, width, height);

  const maxTotal = Math.max(...totals.map((item) => item.total), 1);
  const niceMax = niceCeiling(maxTotal);

  // --- Axes (stroke paths) ---
  context.strokeStyle = "rgba(148, 163, 184, 0.45)";
  context.lineWidth = 1.5;
  context.beginPath();
  // Y-axis
  context.moveTo(padding.left, padding.top);
  context.lineTo(padding.left, padding.top + chartHeight);
  // X-axis
  context.lineTo(padding.left + chartWidth, padding.top + chartHeight);
  context.stroke();

  // Horizontal grid + Y-axis tick labels
  context.fillStyle = "#94a3b8";
  context.font = "12px Inter, system-ui, sans-serif";
  context.textAlign = "right";
  context.textBaseline = "middle";

  const ticks = 4;
  for (let i = 0; i <= ticks; i += 1) {
    const value = (niceMax / ticks) * i;
    const y = padding.top + chartHeight - (value / niceMax) * chartHeight;

    context.strokeStyle = "rgba(148, 163, 184, 0.14)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(padding.left, y);
    context.lineTo(padding.left + chartWidth, y);
    context.stroke();

    context.fillStyle = "#94a3b8";
    context.fillText(formatAxisAmount(value), padding.left - 8, y);
  }

  // --- Bars (blue / indigo / cyan gradients) ---
  const gap = 12;
  const barWidth = Math.max(
    12,
    (chartWidth - gap * (totals.length + 1)) / totals.length,
  );
  const colorPairs: [string, string][] = [
    ["#6366f1", "#3b82f6"],
    ["#06b6d4", "#22d3ee"],
    ["#6366f1", "#3b82f6"],
    ["#06b6d4", "#22d3ee"],
    ["#6366f1", "#3b82f6"],
    ["#06b6d4", "#22d3ee"],
  ];

  totals.forEach((item, index) => {
    const barHeight = (item.total / niceMax) * chartHeight;
    const x = padding.left + gap + index * (barWidth + gap);
    const y = padding.top + chartHeight - barHeight;
    const [from, to] = colorPairs[index % colorPairs.length];
    const gradient = context.createLinearGradient(x, y, x, y + barHeight);
    gradient.addColorStop(0, from);
    gradient.addColorStop(1, to);

    context.fillStyle = gradient;
    roundRect(context, x, y, barWidth, Math.max(barHeight, item.total > 0 ? 2 : 0), 8);
    context.fill();

    // Amount above bar
    context.fillStyle = "#e2e8f0";
    context.font = "600 11px Inter, system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "bottom";
    if (item.total > 0) {
      context.fillText(formatAxisAmount(item.total), x + barWidth / 2, y - 6);
    }

    // Category label under X-axis
    context.fillStyle = "#94a3b8";
    context.font = "11px Inter, system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "top";
    wrapLabel(
      context,
      item.category,
      x + barWidth / 2,
      padding.top + chartHeight + 10,
      barWidth + gap,
    );
  });

  // Chart title
  context.fillStyle = "#0f1c2e";
  context.font = "600 13px Sora, Outfit, system-ui, sans-serif";
  context.textAlign = "left";
  context.textBaseline = "top";
  context.fillText("Total spending by category", padding.left, 8);
}

/** Round up max value to a readable axis ceiling. */
function niceCeiling(value: number): number {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalized = value / magnitude;
  const nice =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return nice * magnitude;
}

function formatAxisAmount(value: number): string {
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  }
  return `$${Math.round(value)}`;
}

/**
 * Canvas path helper: rounded rectangle via arcTo / lineTo, then fill().
 */
function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

/** Draw a category label, splitting long text onto a second line if needed. */
function wrapLabel(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
): void {
  if (context.measureText(text).width <= maxWidth) {
    context.fillText(text, x, y);
    return;
  }

  // Split camel / long words roughly in half for narrow bars
  const mid = Math.ceil(text.length / 2);
  const first = text.slice(0, mid);
  const second = text.slice(mid);
  context.fillText(first, x, y);
  context.fillText(second, x, y + 12);
}

/** Re-export for consumers that want the full category list. */
export { EXPENSE_CATEGORIES };
