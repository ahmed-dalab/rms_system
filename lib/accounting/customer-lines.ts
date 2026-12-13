import { getAccountDefinition } from "@/lib/accounting/chart-of-accounts";
import { assertJournalLinesBalanced } from "@/lib/accounting/balances";
import type { JournalLineRecord } from "@/types/accounting";

export const RECEIVABLE_ACCOUNT_CODE = "1100";

export function buildCustomerPaymentJournalLines(amount: number): JournalLineRecord[] {
  const cash = getAccountDefinition("1000");
  const receivable = getAccountDefinition(RECEIVABLE_ACCOUNT_CODE);
  if (!cash || !receivable) {
    throw new Error("Chart of accounts is incomplete");
  }

  const normalized = Math.round(amount * 100) / 100;
  if (normalized <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  const lines: JournalLineRecord[] = [
    {
      accountCode: cash.code,
      accountName: cash.name,
      debit: normalized,
      credit: 0,
    },
    {
      accountCode: receivable.code,
      accountName: receivable.name,
      debit: 0,
      credit: normalized,
    },
  ];

  assertJournalLinesBalanced(lines);
  return lines;
}

export function buildManualCustomerChargeJournalLines(amount: number): JournalLineRecord[] {
  const receivable = getAccountDefinition(RECEIVABLE_ACCOUNT_CODE);
  const revenue = getAccountDefinition("4000");
  if (!receivable || !revenue) {
    throw new Error("Chart of accounts is incomplete");
  }

  const normalized = Math.round(amount * 100) / 100;
  if (normalized <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  const lines: JournalLineRecord[] = [
    {
      accountCode: receivable.code,
      accountName: receivable.name,
      debit: normalized,
      credit: 0,
    },
    {
      accountCode: revenue.code,
      accountName: revenue.name,
      debit: 0,
      credit: normalized,
    },
  ];

  assertJournalLinesBalanced(lines);
  return lines;
}