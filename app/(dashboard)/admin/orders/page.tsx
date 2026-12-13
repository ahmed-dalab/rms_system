import { Suspense } from "react";

import { AdminOrdersContent } from "@/components/admin/orders/admin-orders-content";
import { OrdersListSkeleton } from "@/components/orders/orders-list-skeleton";

type PageProps = {
  searchParams: Promise<{ filter?: string; status?: string }>;
};

export default async function AdminOrdersPage({ searchParams }: PageProps) {
  const { filter, status } = await searchParams;

  return (
    <Suspense fallback={<OrdersListSkeleton />}>
      <AdminOrdersContent filterParam={filter} statusParam={status} />
    </Suspense>
  );
}
