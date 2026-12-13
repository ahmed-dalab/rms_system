import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { AccountLedgerView } from "@/components/admin/reports/account-ledger-view";
import { Button } from "@/components/ui/button";
import { balanceSheetPath } from "@/lib/accounting/balance-sheet-routes";
import { requireRole } from "@/server/auth/guards";
import { getAccountLedgerDetail } from "@/server/db/repositories/account-ledger.repository";
import { parseBalanceSheetAsOf } from "@/validations/balance-sheet.schema";

type BalanceSheetAccountContentProps = {
  accountCode: string;
  asOfParam?: string;
};

export async function BalanceSheetAccountContent({
  accountCode,
  asOfParam,
}: BalanceSheetAccountContentProps) {
  await requireRole("admin");
  const asOfDate = parseBalanceSheetAsOf(asOfParam);
  const asOfLabel = asOfDate.toISOString().slice(0, 10);
  const detail = await getAccountLedgerDetail(accountCode, asOfDate);

  if (!detail) {
    notFound();
  }

  return (
    <AdminPageShell
      title={detail.accountName}
      description={`${detail.accountCode} · Balance as of ${asOfLabel}`}
    >
      <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2 w-fit">
        <Link href={balanceSheetPath(asOfLabel)}>
          <ArrowLeft />
          Back to balance sheet
        </Link>
      </Button>
      <div className="surface p-4 sm:p-6">
        <AccountLedgerView detail={detail} />
      </div>
    </AdminPageShell>
  );
}