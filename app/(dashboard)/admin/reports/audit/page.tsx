import { Suspense } from "react";

import { AuditLogContent } from "@/components/admin/reports/audit-log-content";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminAuditLogPage() {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full" />}>
      <AuditLogContent />
    </Suspense>
  );
}