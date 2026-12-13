import { ArrowLeft } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Button } from "@/components/ui/button";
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
  {
    loading: () => <Skeleton className="h-64 w-full" />,
  },
);

type OrderDetailContentProps = {
  orderId: string;
};

export async function OrderDetailContent({ orderId }: OrderDetailContentProps) {
  await requireRole("waiter");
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
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-4 sm:px-6">
      <Button asChild variant="ghost" className="-ml-3 min-h-11 px-3 text-muted-foreground">
        <Link href="/waiter/orders"><ArrowLeft /> Orders</Link>
      </Button>
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere sm:text-3xl">
          {formatOrderTableTitle(order.tableLabel)}
        </h1>
        <OrderStatusBadge status={order.status} />
      </header>
      <OrderDetailPanel order={order} customers={customerOptions} compact />
    </div>
  );
}
