"use client";

/**
 * Canvas line chart — monthly spending overview (matches desktop mockup).
 */

import { useEffect, useRef } from "react";
import type { DailySpend } from "@/lib/dashboard-stats";
import { formatCurrency } from "@/utils/format";

type SpendingOverviewChartProps = {
  series: DailySpend[];
  monthLabel: string;
};

export function SpendingOverviewChart({
  series,
  monthLabel,
}: SpendingOverviewChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const draw = () => {
      const width = Math.max(wrap.clientWidth, 280);
      const height = 220;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const pad = { top: 16, right: 16, bottom: 28, left: 44 };
      const w = width - pad.left - pad.right;
      const h = height - pad.top - pad.bottom;
      const max = Math.max(...series.map((s) => s.total), 1);

      // grid
      ctx.strokeStyle = "rgba(148,163,184,0.12)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 3; i += 1) {
        const y = pad.top + (h / 3) * i;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(pad.left + w, y);
        ctx.stroke();
      }

      if (series.every((s) => s.total === 0)) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "13px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("No spending data this month yet", width / 2, height / 2);
        return;
      }

      const points = series.map((s, i) => {
        const x =
          pad.left +
          (series.length <= 1 ? w / 2 : (i / (series.length - 1)) * w);
        const y = pad.top + h - (s.total / max) * h;
        return { x, y, ...s };
      });

      // area fill
      const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + h);
      grad.addColorStop(0, "rgba(59,130,246,0.35)");
      grad.addColorStop(1, "rgba(59,130,246,0.02)");
      ctx.beginPath();
      ctx.moveTo(points[0].x, pad.top + h);
      for (const p of points) ctx.lineTo(p.x, p.y);
      ctx.lineTo(points[points.length - 1].x, pad.top + h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // line
      ctx.beginPath();
      points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      ctx.stroke();

      // peak marker
      const peak = points.reduce((a, b) => (b.total > a.total ? b : a));
      if (peak.total > 0) {
        ctx.beginPath();
        ctx.arc(peak.x, peak.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#22d3ee";
        ctx.fill();
        ctx.strokeStyle = "#0b1224";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#e2e8f0";
        ctx.font = "600 11px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(
          `Day ${peak.day}: ${formatCurrency(peak.total)}`,
          Math.min(Math.max(peak.x, 70), width - 70),
          Math.max(peak.y - 12, 14),
        );
      }

      // x labels (sparse)
      ctx.fillStyle = "#64748b";
      ctx.font = "10px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      const step = Math.ceil(series.length / 6);
      series.forEach((s, i) => {
        if (i % step !== 0 && i !== series.length - 1) return;
        const x = points[i].x;
        ctx.fillText(s.label, x, height - 8);
      });
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [series]);

  return (
    <div className="stat-card flex h-full flex-col p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold">Spending Overview</h2>
          <p className="text-xs text-muted">{monthLabel}</p>
        </div>
      </div>
      <div ref={wrapRef} className="min-h-[220px] flex-1">
        <canvas ref={canvasRef} className="block w-full" />
      </div>
    </div>
  );
}
