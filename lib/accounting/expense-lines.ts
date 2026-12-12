import { getAccountDefinition } from "@/lib/accounting/chart-of-accounts";
import { assertJournalLinesBalanced } from "@/lib/accounting/balances";
import type { JournalLineRecord } from "@/types/accounting";

export function buildCashExpenseJournalLines(
  expenseAccount: { code: string; name: string },
  amount: number,
): JournalLineRecord[] {
  const cash = getAccountDefinition("1000");
  if (!cash) {
    throw new Error("Cash account is not configured");
  }

  const normalized = Math.round(amount * 100) / 100;
  if (normalized <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  const lines: JournalLineRecord[] = [
    {
      accountCode: expenseAccount.code,
      accountName: expenseAccount.name,
      debit: normalized,
      credit: 0,
    },
    {
      accountCode: cash.code,
      accountName: cash.name,
      debit: 0,
      credit: normalized,
    },
  ];

  assertJournalLinesBalanced(lines);
  return lines;
}