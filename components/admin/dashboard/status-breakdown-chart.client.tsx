"use client";

import { ChartPie } from "lucide-react";
import {
  ORDER_STATUS_CHART_COLOR,
  ORDER_STATUS_FILTER_ORDER,
  ORDER_STATUS_META,
} from "@/components/orders/order-status";
import type { StatusCount } from "@/types/report";

type StatusBreakdownChartProps = {
  rows: StatusCount[];
};

export function StatusBreakdownChart({ rows }: StatusBreakdownChartProps) {
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  const segments = ORDER_STATUS_FILTER_ORDER.map((status) => {
    const count = rows.find((row) => row.status === status)?.count ?? 0;
    return { status, count, share: total ? count * 100 / total : 0 };
  });
  const gap = rows.length > 1 ? 0.8 : 0;

  return (
    <section className="surface @container flex flex-col p-4 tabular-nums sm:p-5">
      <h3 className="surface-title">Order status</h3>
      {!total ? (
        <div className="flex min-h-48 flex-1 flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
          <ChartPie className="size-9 text-muted-foreground/60" aria-hidden />
          No orders in this period.
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-4 @min-[23rem]:flex-row @min-[23rem]:gap-6">
          <div className="relative grid size-32 shrink-0 place-items-center @min-[23rem]:size-36">
            <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 size-full -rotate-90">
              {segments.map(({ status, share }, i) => {
                const start = segments.slice(0, i).reduce((sum, row) => sum + row.share, 0);
                return share > 0 && (
                  <circle key={status} cx="50" cy="50" r="43" pathLength="100"
                    stroke="currentColor" strokeWidth="12" fill="none"
                    strokeDasharray={`${share - Math.min(gap, share / 2)} 100`}
                    strokeDashoffset={-start} className={ORDER_STATUS_CHART_COLOR[status]} />
                );
              })}
            </svg>
            <p className="text-center text-xs text-muted-foreground">
              <span className="block text-2xl font-semibold tracking-tight text-foreground">{total}</span>
              Orders
            </p>
          </div>
          <ul className="w-full min-w-0 space-y-2">
            {segments.map(({ status, count, share }) => (
              <li key={status} className="flex items-center gap-2 text-[13px]">
                <span aria-hidden className={`size-2.5 rounded-full bg-current ${ORDER_STATUS_CHART_COLOR[status]}`} />
                {ORDER_STATUS_META[status].label}
                <span className="ml-auto font-semibold">{count}</span>
                <span className="w-11 text-right text-xs text-muted-foreground">{Math.round(share)}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
