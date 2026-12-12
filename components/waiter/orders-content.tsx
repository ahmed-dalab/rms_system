import { WaiterOrders } from "@/components/waiter/waiter-orders.client";
import { requireRole } from "@/server/auth/guards";
import { listOrders } from "@/server/db/repositories/order.repository";
import type { OrderStatus } from "@/types/order";
import { ORDER_STATUSES } from "@/types/order";

type OrdersContentProps = {
  filterParam?: string;
  statusParam?: string;
};

function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export async function OrdersContent({
  filterParam,
  statusParam,
}: OrdersContentProps) {
  await requireRole("waiter");
  const showAll = filterParam === "all";
  const orders = await listOrders({ activeOnly: !showAll });

  const statusFilter =
    statusParam && statusParam !== "all" && isOrderStatus(statusParam)
      ? statusParam
      : null;

  return (
    <WaiterOrders
      orders={orders.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))}
      showAll={showAll}
      status={statusFilter}
    />
  );
}