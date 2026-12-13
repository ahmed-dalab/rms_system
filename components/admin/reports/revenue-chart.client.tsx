"use client";

import { ChartNoAxesCombined } from "lucide-react";
import { useId, useState } from "react";

import { formatMoney } from "@/lib/format/currency";
import { cn } from "@/lib/utils";
import type { DailyRevenueStat, HourlyOrderStat } from "@/types/report";

type RevenueChartProps = {
  data: DailyRevenueStat[];
  hourly?: HourlyOrderStat[];
};

const dateLabel = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", timeZone: "UTC",
});
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact", maximumFractionDigits: 2,
});

type Point = { label: string; detail: string; revenue: number; orderCount: number };

export function RevenueChart({ data, hourly }: RevenueChartProps) {
  const [metric, setMetric] = useState<"revenue" | "orderCount">("revenue");
  const points: Point[] = hourly
    ? hourly.map(({ hour, completedRevenue, orderCount }) => ({
        label: `${hour % 12 || 12}${hour < 12 ? "am" : "pm"}`,
        detail: `${hour % 12 || 12}:00 ${hour < 12 ? "AM" : "PM"}`,
        revenue: completedRevenue, orderCount,
      }))
    : data.map((day) => ({
        ...day, label: dateLabel.format(new Date(day.date)), detail: day.date,
      }));
  const total = points.reduce((sum, point) => sum + point[metric], 0);
  const isMoney = metric === "revenue";
  const ordersLabel = hourly ? "Orders" : "Paid orders";

  return (
    <section className="surface @container flex flex-col p-4 tabular-nums sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="surface-title">{hourly ? "Hourly trend" : "Sales trend"}</h3>
        <div className="flex gap-1 rounded-lg bg-muted p-1 print:hidden" role="group" aria-label="Trend metric">
          {(["revenue", "orderCount"] as const).map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={key === metric}
              onClick={() => setMetric(key)}
              className={cn(
                "cursor-pointer rounded-md px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-ring sm:py-1.5",
                key === metric ? "bg-card shadow-xs" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {key === "revenue" ? "Revenue" : ordersLabel}
            </button>
          ))}
        </div>
      </div>
      {total > 0 ? (
        <>
          <p className="mt-3 flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold tracking-tight">
            {isMoney ? formatMoney(total) : total}
            <span className="text-xs font-normal tracking-normal text-muted-foreground">
              {isMoney ? "in revenue" : ordersLabel.toLowerCase()}
            </span>
          </p>
          <TrendPlot key={metric} points={points} metric={metric} />
        </>
      ) : (
        <div className="flex min-h-52 flex-1 flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
          <ChartNoAxesCombined className="size-9 text-muted-foreground/60" aria-hidden />
          No {isMoney ? "revenue" : ordersLabel.toLowerCase()} in this period.
        </div>
      )}
    </section>
  );
}

function TrendPlot({ points, metric }: {
  points: Point[];
  metric: "revenue" | "orderCount";
}) {
  const id = useId();
  const [cursor, setCursor] = useState<number | null>(null);
  const last = points.length - 1;
  const peak = points.reduce((max, p) => Math.max(max, p[metric]), 0);
  const money = metric === "revenue";
  const unit = Math.max(money ? 0.01 : 1, 10 ** Math.floor(Math.log10(peak / 4)));
  const step = Math.ceil(peak / 4 / unit) * unit;
  const max = step * 4;
  const series = points.map((point, index) => ({
    ...point,
    x: last ? (index / last) * 100 : 50,
    y: 100 - (point[metric] / max) * 100,
  }));
  // Horizontal control points keep each curve within its two observations.
  const line = series.map(({ x, y }, i) => {
    if (!i) return `M${x},${y}`;
    const prev = series[i - 1];
    const mid = (prev.x + x) / 2;
    return `C${mid},${prev.y} ${mid},${y} ${x},${y}`;
  }).join(" ");
  const ticks = Math.min(last, 6);
  const active = series[Math.min(cursor ?? last, last)];
  const valueText = `${active.detail}: ${money ? formatMoney(active.revenue) : active.orderCount}`;

  return (
    <div className="relative mt-7 mr-4 mb-7 ml-12 min-h-44 flex-1 text-[11px] text-muted-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring">
      {[0, 1, 2, 3, 4].map((tick) => (
        <div key={tick} style={{ bottom: `${tick * 25}%` }}
          className="absolute w-full border-t border-dashed border-border" aria-hidden>
          <span className="absolute right-full mr-2 -translate-y-1/2">
            {money && "$"}{compact.format(tick * step)}
          </span>
        </div>
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden
        className="absolute inset-0 size-full overflow-visible text-brand print:text-black">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".22" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
          </linearGradient>
        </defs>
        {last > 0 && (
          <>
            <path d={`${line} L100,100 H0 Z`} fill={`url(#${id})`} />
            <path d={line} stroke="currentColor" fill="none" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const point = series[ticks ? Math.round(i * last / ticks) : 0];
        return (
          <span key={i} style={{ left: `${point.x}%` }} aria-hidden
            className={cn("absolute top-full mt-3 -translate-x-1/2 whitespace-nowrap",
              ticks > 3 && i % 2 && i !== ticks && "hidden @min-[25rem]:block")}>
            {point.label}
          </span>
        );
      })}
      {cursor !== null && (
        <>
          <div className="absolute inset-y-0 border-l border-dashed border-primary/60 print:hidden" style={{ left: `${active.x}%` }} />
          <div className="absolute rounded-lg bg-secondary px-3 py-2 text-xs font-medium whitespace-nowrap text-secondary-foreground shadow-md print:hidden"
            style={{
              left: `${active.x}%`, top: active.y > 40 ? "5%" : "65%",
              transform: `translateX(-${active.x}%)`,
            }}>
            {valueText}
          </div>
        </>
      )}
      <span aria-hidden className="absolute size-3 -translate-1/2 rounded-full border-2 border-card bg-brand ring-4 ring-brand/15"
        style={{ left: `${active.x}%`, top: `${active.y}%` }} />
      <input
        aria-label={money ? "Revenue by period" : "Order count by period"}
        aria-valuetext={valueText}
        type="range" min={0} max={last} value={Math.min(cursor ?? last, last)}
        className="absolute inset-0 size-full cursor-crosshair opacity-0 print:hidden"
        onChange={(event) => setCursor(event.currentTarget.valueAsNumber)}
        onFocus={() => setCursor((value) => value ?? last)}
        onBlur={() => setCursor(null)}
        onPointerLeave={() => setCursor(null)}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
          setCursor(Math.round(ratio * last));
        }}
      />
    </div>
  );
}
