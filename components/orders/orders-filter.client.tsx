"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import {
  ORDER_STATUS_FILTER_ORDER,
  countOrdersByStatus,
  getOrderStatusMeta,
} from "@/components/orders/order-status";
import { cn } from "@/lib/utils";
import type { OrderRecord, OrderStatus } from "@/types/order";

type OrdersFilterProps = {
  orders: OrderRecord[];
  activeLabel?: string;
  allLabel?: string;
  showStatusChips?: boolean;
};

export function OrdersFilter({
  orders,
  activeLabel = "Active",
  allLabel = "All",
  showStatusChips = true,
}: OrdersFilterProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const scope = searchParams.get("filter") === "all" ? "all" : "active";
  const statusParam = searchParams.get("status");
  const selectedStatus: "all" | OrderStatus =
    statusParam &&
    statusParam !== "all" &&
    ORDER_STATUS_FILTER_ORDER.includes(statusParam as OrderStatus)
      ? (statusParam as OrderStatus)
      : "all";

  const counts = countOrdersByStatus(orders);

  function hrefFor(
    filter: "active" | "all",
    status: "all" | OrderStatus,
  ): string {
    const params = new URLSearchParams();
    if (filter === "all") {
      params.set("filter", "all");
    }
    if (status !== "all") {
      params.set("status", status);
    }
    const q = params.toString();
    return q ? `${pathname}?${q}` : pathname;
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div
        role="tablist"
        aria-label="Order scope"
        className="inline-flex w-full max-w-md items-center gap-2 rounded-lg border border-border bg-card p-1 sm:w-auto"
      >
        <Link
          href={hrefFor("active", selectedStatus)}
          role="tab"
          aria-selected={scope === "active"}
          className={cn(
            "flex min-h-12 flex-1 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors sm:flex-initial",
            scope === "active"
              ? "bg-secondary text-secondary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {activeLabel}
        </Link>
        <Link
          href={hrefFor("all", selectedStatus)}
          role="tab"
          aria-selected={scope === "all"}
          className={cn(
            "flex min-h-12 flex-1 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors sm:flex-initial",
            scope === "all"
              ? "bg-secondary text-secondary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {allLabel}
        </Link>
      </div>

      {showStatusChips ? (
        <div
          role="tablist"
          aria-label="Order status"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          <StatusChip
            href={hrefFor(scope, "all")}
            selected={selectedStatus === "all"}
            label="All"
            count={counts.all}
          />
          {ORDER_STATUS_FILTER_ORDER.map((status) => {
            const count = counts[status];
            if (count === 0 && selectedStatus !== status) {
              return null;
            }
            const meta = getOrderStatusMeta(status);
            return (
              <StatusChip
                key={status}
                href={hrefFor(scope, status)}
                selected={selectedStatus === status}
                label={meta.label}
                count={count}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function StatusChip({
  href,
  selected,
  label,
  count,
}: {
  href: string;
  selected: boolean;
  label: string;
  count: number;
}) {
  return (
    <Link
      href={href}
      role="tab"
      aria-selected={selected}
      className={cn(
        "inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
        selected
          ? "border-primary bg-primary/10 text-foreground"
          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
      )}
    >
      <span>{label}</span>
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
          selected ? "bg-primary text-primary-foreground" : "bg-muted",
        )}
      >
        {count}
      </span>
    </Link>
  );
}