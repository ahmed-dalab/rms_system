import dynamic from "next/dynamic";
import { Suspense } from "react";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/server/auth/guards";
import {
  listAllCustomerTransactions,
  listCustomers,
} from "@/server/db/repositories/customer.repository";

const CustomerManager = dynamic(
  () =>
    import("@/components/admin/customers/customer-manager.client").then(
      (mod) => mod.CustomerManager,
    ),
  { loading: () => <Skeleton className="h-48 w-full" /> },
);

export async function CustomersContent() {
  await requireRole("admin");
  const [customers, transactions] = await Promise.all([
    listCustomers(),
    listAllCustomerTransactions(),
  ]);

  return (
    <AdminPageShell
      title="Customers"
      description="Track regular guests and running balances for account sales."
    >
      <Suspense fallback={<Skeleton className="h-48 w-full" />}>
        <CustomerManager customers={customers} transactions={transactions} />
      </Suspense>
    </AdminPageShell>
  );
}