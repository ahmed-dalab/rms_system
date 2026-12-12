"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { ElapsedTime, useElapsedMinutes } from "@/components/orders/elapsed-time.client";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { isOrderClosed } from "@/lib/constants/order-flow";
import {
  formatMoneyFromCents,
  priceToCents,
  totalCentsWithVat,
} from "@/lib/format-money";
import { formatOrderTableTitle } from "@/lib/format/order-display";
import { cn } from "@/lib/utils";
import type { OrderRecord } from "@/types/order";

const LATE_AFTER_MINUTES = 20;

type OrderCardProps = {
  order: OrderRecord;
  detailHref: string;
};

export function OrderCard({ order, detailHref }: OrderCardProps) {
  const closed = isOrderClosed(order.status);
  const itemCount = order.items.reduce((sum, line) => sum + line.quantity, 0);
  const totalCents = totalCentsWithVat(priceToCents(order.subtotal), order.vatBps);
  const elapsedMinutes = useElapsedMinutes(order.createdAt);
  const isLate =
    !closed &&
    elapsedMinutes !== null &&
    elapsedMinutes >= LATE_AFTER_MINUTES;

  return (
    <Link
      href={detailHref}
      className={cn(
        "surface group flex flex-col transition-shadow hover:shadow-md focus-visible:outline-ring active:bg-accent",
        isLate && "border-l-4 border-l-amber-500",
      )}
    >
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xl leading-tight font-semibold tracking-tight wrap-anywhere group-hover:text-primary">
              {formatOrderTableTitle(order.tableLabel)}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground">
          {order.items.map((line) => `${line.quantity} × ${line.name}`).join(" · ")}
        </p>
        {order.notes ? (
          <p className="line-clamp-2 rounded-md bg-accent px-2.5 py-1.5 text-xs text-accent-foreground">
            {order.notes}
          </p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-3">
          {closed ? (
            <time dateTime={order.createdAt} className="text-xs text-muted-foreground" suppressHydrationWarning>
              {new Date(order.createdAt).toLocaleString(undefined, {
                month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
              })}
            </time>
          ) : (
            <ElapsedTime since={order.createdAt} warnAfterMinutes={LATE_AFTER_MINUTES} />
          )}
          <span className="text-xs text-muted-foreground">· {itemCount} {itemCount === 1 ? "item" : "items"}</span>
          <span className="ml-auto font-semibold tabular-nums">
            {formatMoneyFromCents(totalCents)}
          </span>
          <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
        </div>
      </div>
    </Link>
  );
}