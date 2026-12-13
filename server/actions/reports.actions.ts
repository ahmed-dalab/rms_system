"use server";

import { requireRole } from "@/server/auth/guards";
import { getAccountLedgerDetail } from "@/server/db/repositories/account-ledger.repository";
import { parseBalanceSheetAsOf } from "@/validations/balance-sheet.schema";
import type { AccountLedgerDetail } from "@/types/accounting";

export async function getAccountLedgerDetailAction(
  accountCode: string,
  asOf: string,
): Promise<AccountLedgerDetail | null> {
  await requireRole("admin");
  const code = accountCode.trim();
  if (!code) {
    return null;
  }
  const asOfDate = parseBalanceSheetAsOf(asOf);
  return getAccountLedgerDetail(code, asOfDate);
}