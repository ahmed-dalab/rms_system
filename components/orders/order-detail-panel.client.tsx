"use client";

import { ArrowLeft, StickyNote } from "lucide-react";
import Link from "next/link";

import { OrderDetailActions } from "@/components/orders/order-detail-actions.client";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { OrderStatusSteps } from "@/components/orders/order-status-steps";
import { OrderTotalsSummary } from "@/components/orders/order-totals-summary";
import { ElapsedTime } from "@/components/orders/elapsed-time.client";
import { Button } from "@/components/ui/button";
import { useMoneyFormatters } from "@/components/layout/currency-provider";
import {
  formatOrderTableTitle,
  orderStaffRoleLabel,
} from "@/lib/format/order-display";
import { isOrderClosed } from "@/lib/constants/order-flow";
import { useLgViewport } from "@/lib/hooks/use-lg-viewport";
import type { OrderRecord } from "@/types/order";

type CustomerOption = { id: string; name: string };

type OrderDetailPanelProps = {
  order: OrderRecord;
  customers?: CustomerOption[];
  compact?: boolean;
  backHref?: string;
  backLabel?: string;
};

export function OrderDetailPanel({
  order,
  customers = [],
  compact = false,
  backHref,
  backLabel = "Back to orders",
}: OrderDetailPanelProps) {
  const { formatMoney } = useMoneyFormatters();
  const isLg = useLgViewport();
  const closed = isOrderClosed(order.status);
  const itemCount = order.items.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <div className={closed ? "space-y-4" : "space-y-4 pb-[calc(12rem+env(safe-area-inset-bottom))] lg:pb-0"}>
      {backHref ? (
        <Button asChild variant="ghost" size="sm" className="-ml-2 h-10 w-fit">
          <Link href={backHref}>
            <ArrowLeft />
            {backLabel}
          </Link>
        </Button>
      ) : null}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4">
          <section className="surface overflow-hidden">
            <header className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-sm font-semibold">Items</h2>
              <span className="text-xs text-muted-foreground">
                {itemCount} item{itemCount === 1 ? "" : "s"}
              </span>
            </header>
            <ul className="divide-y divide-border">
              {order.items.map((line) => (
                <li
                  key={`${line.menuItemId}-${line.name}`}
                  className="flex items-center gap-3 px-4 py-3 text-sm"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-xs font-bold text-accent-foreground tabular-nums">
                    {line.quantity}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium wrap-anywhere">{line.name}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {formatMoney(line.price)} each
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {formatMoney(line.price * line.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <footer className="border-t border-border bg-muted/40 px-4 py-3">
              <OrderTotalsSummary subtotal={order.subtotal} vatBps={order.vatBps} />
            </footer>
          </section>

          {order.notes ? (
            <section className="flex gap-3 rounded-lg border border-border bg-accent/50 px-4 py-3">
              <StickyNote className="mt-0.5 size-4 shrink-0 text-accent-foreground" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-accent-foreground">
                  Notes
                </p>
                <p className="mt-1 text-sm">{order.notes}</p>
              </div>
            </section>
          ) : null}
        </div>

        <aside className="surface space-y-4 p-4 lg:sticky lg:top-20">
          {!compact && (
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Table
              </p>
              <p className="text-2xl font-bold leading-tight">
                {formatOrderTableTitle(order.tableLabel)}
              </p>
              <div className="mt-1">
                <ElapsedTime since={order.createdAt} />
              </div>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>
          )}

          <dl className={`grid grid-cols-2 gap-3 text-sm ${compact ? "" : "border-y border-border py-3"}`}>
            <div>
              <dt className="text-xs text-muted-foreground">
                {orderStaffRoleLabel(order.takenByRole)}
              </dt>
              <dd className="truncate font-medium">{order.waiterName}</dd>
            </div>
            {order.customerName ? (
              <div className="col-span-2">
                <dt className="text-xs text-muted-foreground">Customer</dt>
                <dd className="truncate font-medium">{order.customerName}</dd>
              </div>
            ) : null}
            {order.paymentMethod ? (
              <div>
                <dt className="text-xs text-muted-foreground">Payment</dt>
                <dd className="font-medium capitalize">
                  {order.paymentMethod === "account" ? "Account" : "Cash"}
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs text-muted-foreground">Placed</dt>
              <dd className="font-medium" suppressHydrationWarning>
                {new Date(order.createdAt).toLocaleString(undefined, {
                  ...(compact ? { month: "short", day: "numeric" } as const : {}),
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </dd>
            </div>
          </dl>

          {!compact && <OrderStatusSteps status={order.status} />}

          {!closed && isLg ? (
            <div className="border-t border-border pt-4">
              <OrderDetailActions
                orderId={order.id}
                status={order.status}
                orderCustomerId={order.customerId}
                customers={customers}
              />
            </div>
          ) : null}
        </aside>
      </div>

      {!closed && !isLg ? (
        <div className="fixed inset-x-0 bottom-0 z-30 max-h-[55dvh] overflow-y-auto border-t border-border bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg">
          <OrderDetailActions
            orderId={order.id}
            status={order.status}
            orderCustomerId={order.customerId}
            customers={customers}
          />
        </div>
      ) : null}
    </div>
  );
}