import { Suspense } from "react";

import { InventoryContent } from "@/components/admin/inventory/inventory-content";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminInventoryPage() {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full" />}>
      <InventoryContent />
    </Suspense>
  );
}