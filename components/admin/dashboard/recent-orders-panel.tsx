import { ChevronRight, ReceiptText } from "lucide-react";
import Link from "next/link";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { formatMoneyFromCents, priceToCents, totalCentsWithVat } from "@/lib/format-money";
import { formatShortDate, formatTime } from "@/lib/format/datetime";
import { formatOrderTableTitle } from "@/lib/format/order-display";
import type { OrderRecord } from "@/types/order";

export function RecentOrdersPanel({ orders }: { orders: OrderRecord[] }) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-5 py-10 text-center text-sm text-muted-foreground">
        <ReceiptText aria-hidden className="size-8" />
        No orders yet.
        <Link href="/admin/pos" className="font-medium text-primary hover:underline">Start an order</Link>
      </div>
    );
  }

  return (
    <ul className="@container divide-y divide-border/70 tabular-nums">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            href={`/admin/orders/${order.id}`}
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-3 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring @min-[27rem]:grid-cols-[minmax(0,1fr)_7.25rem_minmax(5.5rem,auto)_1rem] @min-[27rem]:px-5"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="truncate text-sm font-semibold group-hover:text-primary">
                {formatOrderTableTitle(order.tableLabel)}
                <span className="font-normal text-muted-foreground"> · {order.waiterName}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {formatShortDate(order.createdAt)} · {formatTime(order.createdAt)}
              </p>
            </div>
            <OrderStatusBadge status={order.status} className="min-h-6 justify-self-start border-0" />
            <span className="col-start-2 row-start-1 text-right text-sm font-semibold @min-[27rem]:col-start-3">
              {formatMoneyFromCents(totalCentsWithVat(priceToCents(order.subtotal), order.vatBps))}
            </span>
            <ChevronRight aria-hidden className="size-4 justify-self-end text-muted-foreground group-hover:text-primary" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
