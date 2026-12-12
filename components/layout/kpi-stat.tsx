import Link from "next/link";

import { cn } from "@/lib/utils";

type KpiStatProps = {
  label: string;
  value: string;
  hint?: string;
  href?: string;
  hrefLabel?: string;
  className?: string;
};

export function KpiStat({
  label,
  value,
  hint,
  href,
  hrefLabel = "View",
  className,
}: KpiStatProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-5 shadow-sm transition-shadow hover:shadow-md",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-primary/5"
        aria-hidden
      />
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
        {value}
      </p>
      {hint ? (
        <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
      ) : null}
      {href ? (
        <Link
          href={href}
          className="mt-3 inline-flex items-center text-xs font-semibold text-primary hover:underline"
        >
          {hrefLabel}
        </Link>
      ) : null}
    </div>
  );
}