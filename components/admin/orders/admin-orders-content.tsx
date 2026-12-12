import dynamic from "next/dynamic";
import { Suspense } from "react";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { OrdersList } from "@/components/orders/orders-list";
import { OrdersListSkeleton } from "@/components/orders/orders-list-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/server/auth/guards";
import { listOrders } from "@/server/db/repositories/order.repository";
import type { OrderStatus } from "@/types/order";
import { ORDER_STATUSES } from "@/types/order";

const OrdersFilter = dynamic(
  () =>
    import("@/components/orders/orders-filter.client").then(
      (mod) => mod.OrdersFilter,
    ),
  { loading: () => <Skeleton className="h-28 w-full max-w-xl" /> },
);

type AdminOrdersContentProps = {
  filterParam?: string;
  statusParam?: string;
};

function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export async function AdminOrdersContent({
  filterParam,
  statusParam,
}: AdminOrdersContentProps) {
  await requireRole("admin");
  const showAll = filterParam === "all";
  const orders = await listOrders({ activeOnly: !showAll });

  const statusFilter =
    statusParam && statusParam !== "all" && isOrderStatus(statusParam)
      ? statusParam
      : null;

  const visibleOrders = (
    statusFilter ? orders.filter((o) => o.status === statusFilter) : orders
  ).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <AdminPageShell
      title="Orders"
      description="Monitor floor activity and update order status."
      actions={
        <Suspense fallback={<Skeleton className="h-28 w-full max-w-xl" />}>
          <OrdersFilter orders={orders} />
        </Suspense>
      }
    >
      <Suspense fallback={<OrdersListSkeleton />}>
        <OrdersList
          orders={visibleOrders}
          detailBasePath="/admin/orders"
          emptyAction={{
            href: "/admin/pos",
            label: "Start a new order",
          }}
        />
      </Suspense>
    </AdminPageShell>
  );
}