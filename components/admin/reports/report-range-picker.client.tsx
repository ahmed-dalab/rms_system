"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import { DASHBOARD_CHART_RANGES } from "@/lib/dashboard-range";
import { cn } from "@/lib/utils";
import { REPORT_RANGES, type ReportRange } from "@/types/report";

const labels: Record<ReportRange, string> = {
  today: "Today",
  "7d": "7 days",
  "30d": "30 days",
  all: "All time",
};

export function ReportRangePicker({ current, dashboard }: { current: ReportRange; dashboard?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const ranges = dashboard ? DASHBOARD_CHART_RANGES : REPORT_RANGES;

  function setRange(range: ReportRange) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("range", range);
    startTransition(() => router.push(`${pathname}?${params}`, { scroll: false }));
  }

  return (
    <div className="flex items-center gap-2" aria-busy={pending}>
      {pending && <Loader2 aria-label="Updating period" className="size-4 animate-spin text-primary" />}
      <div className="inline-flex flex-wrap rounded-xl border border-border bg-card p-1 shadow-xs"
        role="group" aria-label="Date range">
        {ranges.map((range) => (
          <button
            key={range}
            type="button"
            aria-pressed={current === range}
            className={cn(
              "cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-ring sm:px-4 sm:text-[13px]",
              current === range ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
            onClick={() => setRange(range)}
          >
            {labels[range]}
          </button>
        ))}
      </div>
    </div>
  );
}
