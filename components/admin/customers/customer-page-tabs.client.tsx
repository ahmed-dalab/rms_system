"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";

export type CustomerPageTab = "customers" | "charges" | "payments";

type CustomerPageTabsProps = {
  counts: {
    customers: number;
    charges: number;
    payments: number;
  };
};

function parseTab(value: string | null): CustomerPageTab {
  if (value === "charges" || value === "payments") {
    return value;
  }
  return "customers";
}

export function useCustomerPageTab(): CustomerPageTab {
  const searchParams = useSearchParams();
  return parseTab(searchParams.get("tab"));
}

export function CustomerPageTabs({ counts }: CustomerPageTabsProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = parseTab(searchParams.get("tab"));

  function hrefFor(tab: CustomerPageTab) {
    if (tab === "customers") {
      return pathname;
    }
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    return `${pathname}?${params.toString()}`;
  }

  const items: { id: CustomerPageTab; label: string; count: number }[] = [
    { id: "customers", label: "Customers", count: counts.customers },
    { id: "charges", label: "Charges", count: counts.charges },
    { id: "payments", label: "Payments", count: counts.payments },
  ];

  return (
    <div
      role="tablist"
      aria-label="Customer sections"
      className="inline-flex w-full flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-1 sm:w-auto"
    >
      {items.map((item) => (
        <Link
          key={item.id}
          href={hrefFor(item.id)}
          role="tab"
          aria-selected={active === item.id}
          className={cn(
            "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors sm:flex-initial",
            active === item.id
              ? "bg-secondary text-secondary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {item.label}
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs tabular-nums",
              active === item.id ? "bg-background/20" : "bg-muted text-muted-foreground",
            )}
          >
            {item.count}
          </span>
        </Link>
      ))}
    </div>
  );
}