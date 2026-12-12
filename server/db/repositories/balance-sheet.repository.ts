import { createAccountLookup } from "@/lib/accounting/account-registry";
import { buildBalanceSheetReport } from "@/lib/accounting/balances";
import { listExpenseCategories } from "@/server/db/repositories/expense-category.repository";
import {
  aggregateAccountBalancesAsOf,
  backfillPaidOrderJournals,
} from "@/server/db/repositories/journal.repository";
import { postOrderSaleJournal } from "@/server/services/order-accounting.service";
import type { BalanceSheetReport } from "@/types/accounting";

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export async function getBalanceSheet(asOfDate: Date): Promise<BalanceSheetReport> {
  const [backfilledOrders, categories, rows] = await Promise.all([
    backfillPaidOrderJournals(postOrderSaleJournal),
    listExpenseCategories(),
    aggregateAccountBalancesAsOf(endOfDay(asOfDate)),
  ]);
  const lookup = createAccountLookup(categories);
  const report = buildBalanceSheetReport(
    asOfDate.toISOString().slice(0, 10),
    rows,
    lookup,
  );

  return {
    ...report,
    backfilledOrders,
  };
}