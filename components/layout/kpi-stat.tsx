import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type KpiStatProps = {
  label: string;
  icon: LucideIcon;
  tone: "revenue" | "orders" | "average" | "open";
  value: string;
  hint?: string;
  /** Day-over-day percent change vs yesterday */
  changePercent?: number | null;
  href?: string;
  hrefLabel?: string;
  className?: string;
};

export function KpiStat({
  label,
  icon: Icon,
  tone,
  value,
  hint,
  changePercent,
  href,
  hrefLabel,
  className,
}: KpiStatProps) {
  const featured = tone === "revenue";
  const change = changePercent == null ? null : Number(changePercent.toFixed(1));
  const direction = Math.sign(change ?? 0);
  const Arrow = direction === 0 ? Minus : direction > 0 ? ArrowUpRight : ArrowDownRight;
  const iconStyle = {
    revenue: "bg-white/10 text-orange-300",
    orders: "bg-blue-50 text-blue-700",
    average: "bg-emerald-50 text-emerald-700",
    open: "bg-accent text-primary",
  }[tone];

  return (
    <div
      className={cn(
        "surface @container relative flex flex-col p-3.5 tabular-nums sm:p-5 print:p-2",
        featured && "revenue-tile border-transparent text-white",
        href && "transition-shadow hover:shadow-md focus-within:ring-2 focus-within:ring-ring",
        className,
      )}
    >
      <div className="grid grid-cols-[1fr_auto] items-center gap-2 @min-[11rem]:grid-cols-[auto_1fr_auto]">
        <span className={cn("grid size-8 place-items-center rounded-xl sm:size-9 print:hidden", iconStyle)}>
          <Icon className="size-[1.125rem]" aria-hidden />
        </span>
        <p className={cn("col-span-full row-start-2 text-xs font-medium @min-[11rem]:col-auto @min-[11rem]:row-auto @min-[11rem]:text-sm", featured ? "text-white/90" : "text-muted-foreground")}>
          {label}
        </p>
        {href && (
          <Link href={href} aria-label={hrefLabel ?? label}
            className="ml-auto outline-none after:absolute after:inset-0 after:rounded-2xl print:hidden">
            <ArrowUpRight aria-hidden className="size-4 opacity-60 transition-opacity group-hover:opacity-100" />
          </Link>
        )}
      </div>
      <p className="mt-3 text-[clamp(1.125rem,15cqi,2rem)] leading-tight font-semibold tracking-[-0.04em] wrap-anywhere">
        {value}
      </p>
      <p className={cn("mt-auto flex flex-wrap items-center gap-1.5 pt-2 text-xs", featured ? "text-white/80" : "text-muted-foreground")}>
        {change === null ? hint : (
          <>
            <span className={cn(
              "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold",
              direction === 0 && "bg-muted text-muted-foreground",
              direction > 0 && "bg-success-muted text-success-muted-foreground",
              direction < 0 && "bg-red-50 text-red-800",
            )}>
              <Arrow className="size-3.5" aria-hidden />
              {change > 0 ? "+" : ""}{change}%
            </span>
            vs yesterday
          </>
        )}
      </p>
    </div>
  );
}