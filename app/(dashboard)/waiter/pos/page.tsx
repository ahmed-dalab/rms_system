import { Suspense } from "react";

import { PosPageContent } from "@/components/pos/pos-page-content";
import { PosSkeleton } from "@/components/pos/pos-skeleton";

export default function WaiterPosPage() {
  return (
    <Suspense fallback={<PosSkeleton />}>
      <PosPageContent portal="waiter" />
    </Suspense>
  );
}
