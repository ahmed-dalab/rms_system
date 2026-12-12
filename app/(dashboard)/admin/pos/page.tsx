import { Suspense } from "react";

import { PosPageContent } from "@/components/pos/pos-page-content";
import { PosSkeleton } from "@/components/pos/pos-skeleton";

export default function AdminPosPage() {
  return (
    <Suspense fallback={<PosSkeleton />}>
      <PosPageContent portal="admin" />
    </Suspense>
  );
}