import dynamic from "next/dynamic";
import { Suspense } from "react";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { BalanceSheetTable } from "@/components/admin/reports/balance-sheet-table";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/server/auth/guards";
import { getBalanceSheet } from "@/server/db/repositories/balance-sheet.repository";
import { parseBalanceSheetAsOf } from "@/validations/balance-sheet.schema";

const BalanceSheetAsOfPicker = dynamic(
  () =>
    import("@/components/admin/reports/balance-sheet-as-of-picker.client").then(
      (mod) => mod.BalanceSheetAsOfPicker,
    ),
  { loading: () => <Skeleton className="h-9 w-40" /> },
);

type BalanceSheetContentProps = {
  asOfParam?: string;
};

export async function BalanceSheetContent({
  asOfParam,
}: BalanceSheetContentProps) {
  await requireRole("admin");
  const asOfDate = parseBalanceSheetAsOf(asOfParam);
  const asOfLabel = asOfDate.toISOString().slice(0, 10);
  const report = await getBalanceSheet(asOfDate);

  return (
    <AdminPageShell
      title="Balance sheet"
      description="Assets, liabilities, and equity from posted journal entries (double-entry)."
    >
      <Suspense fallback={<Skeleton className="h-9 w-40" />}>
        <BalanceSheetAsOfPicker current={asOfLabel} />
      </Suspense>
      {report.backfilledOrders > 0 ? (
        <p className="text-sm text-muted-foreground">
          Synced {report.backfilledOrders} completed order
          {report.backfilledOrders === 1 ? "" : "s"} into the ledger for this
          view.
        </p>
      ) : null}
      <BalanceSheetTable report={report} />
    </AdminPageShell>
  );
}