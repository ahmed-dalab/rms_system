import { Suspense } from "react";

import { CustomersContent } from "@/components/admin/customers/customers-content";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminCustomersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full" />}>
      <CustomersContent />
    </Suspense>
  );
}