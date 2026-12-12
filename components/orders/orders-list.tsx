import Link from "next/link";

import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/layout/data-table";
import { EmptyState } from "@/components/layout/empty-state";
import { ElapsedTime } from "@/components/orders/elapsed-time.client";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Button } from "@/components/ui/button";
import { isOrderClosed } from "@/lib/constants/order-flow";
import {
  formatMoneyFromCents,
  priceToCents,
  totalCentsWithVat,
} from "@/lib/format-money";
import {
  formatOrderTableTitle,
  orderStaffRoleLabel,
} from "@/lib/format/order-display";
import type { OrderRecord } from "@/types/order";

const LATE_AFTER_MINUTES = 20;

type OrdersListProps = {
  orders: OrderRecord[];
  detailBasePath: "/waiter/orders" | "/admin/orders";
  emptyAction?: { href: string; label: string };
};

export function OrdersList({
  orders,
  detailBasePath,
  emptyAction,
}: OrdersListProps) {
  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders"
        description={
          emptyAction
            ? "Nothing to show for this filter."
            : "Orders appear here once staff send tickets from the POS."
        }
        action={
          emptyAction ? (
            <Button asChild size="sm" className="min-h-12">
              <Link href={emptyAction.href}>{emptyAction.label}</Link>
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <DataTable>
      <DataTableHead>
        <DataTableHeaderCell>Table</DataTableHeaderCell>
        <DataTableHeaderCell>Staff</DataTableHeaderCell>
        <DataTableHeaderCell align="right">Total</DataTableHeaderCell>
        <DataTableHeaderCell>Status</DataTableHeaderCell>
        <DataTableHeaderCell>Waiting</DataTableHeaderCell>
        <DataTableHeaderCell align="right"> </DataTableHeaderCell>
      </DataTableHead>
      <DataTableBody>
        {orders.map((order) => {
          const closed = isOrderClosed(order.status);
          const totalCents = totalCentsWithVat(priceToCents(order.subtotal), order.vatBps);

          return (
            <DataTableRow key={order.id}>
              <DataTableCell className="font-semibold">
                {formatOrderTableTitle(order.tableLabel)}
              </DataTableCell>
              <DataTableCell className="text-muted-foreground">
                <span className="block truncate">{order.waiterName}</span>
                <span className="text-xs text-muted-foreground/80">
                  {orderStaffRoleLabel(order.takenByRole)}
                </span>
              </DataTableCell>
              <DataTableCell align="right" className="font-medium tabular-nums">
                {formatMoneyFromCents(totalCents)}
              </DataTableCell>
              <DataTableCell>
                <OrderStatusBadge status={order.status} />
              </DataTableCell>
              <DataTableCell>
                <ElapsedTime
                  since={order.createdAt}
                  warnAfterMinutes={
                    closed ? undefined : LATE_AFTER_MINUTES
                  }
                />
              </DataTableCell>
              <DataTableCell align="right">
                <Button asChild variant="ghost" size="sm" className="min-h-12">
                  <Link href={`${detailBasePath}/${order.id}`}>Open</Link>
                </Button>
              </DataTableCell>
            </DataTableRow>
          );
        })}
      </DataTableBody>
    </DataTable>
  );
}