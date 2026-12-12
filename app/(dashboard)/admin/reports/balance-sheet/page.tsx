import { Suspense } from "react";

import { BalanceSheetContent } from "@/components/admin/reports/balance-sheet-content";
import { Skeleton } from "@/components/ui/skeleton";

type PageProps = {
  searchParams: Promise<{ asOf?: string }>;
};

export default async function AdminBalanceSheetPage({
  searchParams,
}: PageProps) {
  const { asOf } = await searchParams;

  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <BalanceSheetContent asOfParam={asOf} />
    </Suspense>
  );
}