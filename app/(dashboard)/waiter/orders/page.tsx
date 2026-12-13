import { Suspense } from "react";

import { OrdersContent } from "@/components/waiter/orders-content";
import { OrdersGridSkeleton } from "@/components/orders/orders-grid-skeleton";

type PageProps = {
  searchParams: Promise<{ filter?: string; status?: string }>;
};

export default async function WaiterOrdersPage({ searchParams }: PageProps) {
  const { filter, status } = await searchParams;

  return (
    <Suspense fallback={<OrdersGridSkeleton />}>
      <OrdersContent filterParam={filter} statusParam={status} />
    </Suspense>
  );
}
