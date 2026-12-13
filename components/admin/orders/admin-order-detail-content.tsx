import dynamic from "next/dynamic";
import { notFound } from "next/navigation";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { formatOrderTableTitle } from "@/lib/format/order-display";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/server/auth/guards";
import { listCustomers } from "@/server/db/repositories/customer.repository";
import { findOrderById } from "@/server/db/repositories/order.repository";

const OrderDetailPanel = dynamic(
  () =>
    import("@/components/orders/order-detail-panel.client").then(
      (mod) => mod.OrderDetailPanel,
    ),
  { loading: () => <Skeleton className="h-64 w-full" /> },
);

export async function AdminOrderDetailContent({ orderId }: { orderId: string }) {
  await requireRole("admin");
  const [order, customers] = await Promise.all([
    findOrderById(orderId),
    listCustomers(),
  ]);
  if (!order) {
    notFound();
  }
  const customerOptions = customers.map((customer) => ({
    id: customer.id,
    name: customer.name,
  }));

  return (
    <AdminPageShell
      title={formatOrderTableTitle(order.tableLabel)}
      description={`Order placed ${new Date(order.createdAt).toLocaleString()}`}
    >
      <OrderDetailPanel
        order={order}
        customers={customerOptions}
        backHref="/admin/orders"
        backLabel="Back to orders"
      />
    </AdminPageShell>
  );
}
