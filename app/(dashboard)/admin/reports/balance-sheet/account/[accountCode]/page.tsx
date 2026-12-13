import { Suspense } from "react";

import { BalanceSheetAccountContent } from "@/components/admin/reports/balance-sheet-account-content";
import { Skeleton } from "@/components/ui/skeleton";

type PageProps = {
  params: Promise<{ accountCode: string }>;
  searchParams: Promise<{ asOf?: string }>;
};

export default async function BalanceSheetAccountPage({
  params,
  searchParams,
}: PageProps) {
  const { accountCode } = await params;
  const { asOf } = await searchParams;

  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <BalanceSheetAccountContent
        accountCode={decodeURIComponent(accountCode)}
        asOfParam={asOf}
      />
    </Suspense>
  );
}