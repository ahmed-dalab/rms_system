import type { LucideIcon } from "lucide-react";
import {
  Ban,
  CheckCircle2,
  ChefHat,
  Clock,
  UtensilsCrossed,
} from "lucide-react";

import type { OrderRecord, OrderStatus } from "@/types/order";
import { ORDER_STATUSES } from "@/types/order";

export type OrderStatusMeta = {
  label: string;
  badgeClassName: string;
  icon: LucideIcon;
};

export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  pending: {
    label: "Pending",
    icon: Clock,
    badgeClassName:
      "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-100",
  },
  preparing: {
    label: "Preparing",
    icon: ChefHat,
    badgeClassName:
      "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-500/40 dark:bg-blue-950/50 dark:text-blue-100",
  },
  served: {
    label: "Served",
    icon: UtensilsCrossed,
    badgeClassName:
      "border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-500/40 dark:bg-teal-950/50 dark:text-teal-100",
  },
  paid: {
    label: "Completed",
    icon: CheckCircle2,
    badgeClassName:
      "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-100",
  },
  cancelled: {
    label: "Cancelled",
    icon: Ban,
    badgeClassName:
      "border-border bg-muted text-muted-foreground",
  },
};

export function getOrderStatusMeta(status: OrderStatus): OrderStatusMeta {
  return ORDER_STATUS_META[status];
}

/** Both chart segments and legend markers inherit currentColor. */
export const ORDER_STATUS_CHART_COLOR: Record<OrderStatus, string> = {
  pending: "text-amber-500",
  preparing: "text-blue-500",
  served: "text-teal-500",
  paid: "text-emerald-700",
  cancelled: "text-stone-400",
};

/** Chip order for filters (active statuses first). */
export const ORDER_STATUS_FILTER_ORDER: OrderStatus[] = [
  "pending",
  "preparing",
  "served",
  "paid",
  "cancelled",
];

export function countOrdersByStatus(
  orders: OrderRecord[],
): Record<"all" | OrderStatus, number> {
  const counts = {
    all: orders.length,
  } as Record<"all" | OrderStatus, number>;

  for (const status of ORDER_STATUSES) {
    counts[status] = 0;
  }

  for (const order of orders) {
    counts[order.status] += 1;
  }

  return counts;
}