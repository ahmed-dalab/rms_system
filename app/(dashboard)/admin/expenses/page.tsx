import { Suspense } from "react";

import { ExpensesContent } from "@/components/admin/expenses/expenses-content";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminExpensesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <ExpensesContent />
    </Suspense>
  );
}