import { getAccountDefinition } from "@/lib/accounting/chart-of-accounts";
import { assertJournalLinesBalanced } from "@/lib/accounting/balances";
import type { JournalLineRecord } from "@/types/accounting";

export const INVENTORY_ACCOUNT_CODE = "1200";
/** Expense account for usage, waste, and manual stock removals. */
export const INVENTORY_USAGE_EXPENSE_CODE = "5910";
export const INVENTORY_USAGE_EXPENSE_NAME = "Inventory usage";

export function buildCashInventoryPurchaseJournalLines(amount: number): JournalLineRecord[] {
  const cash = getAccountDefinition("1000");
  const inventory = getAccountDefinition(INVENTORY_ACCOUNT_CODE);
  if (!cash || !inventory) {
    throw new Error("Chart of accounts is incomplete");
  }

  const normalized = Math.round(amount * 100) / 100;
  if (normalized <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  const lines: JournalLineRecord[] = [
    {
      accountCode: inventory.code,
      accountName: inventory.name,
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

export function buildInventoryRemovalJournalLines(amount: number): JournalLineRecord[] {
  const inventory = getAccountDefinition(INVENTORY_ACCOUNT_CODE);
  if (!inventory) {
    throw new Error("Chart of accounts is incomplete");
  }

  const normalized = Math.round(amount * 100) / 100;
  if (normalized <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  const lines: JournalLineRecord[] = [
    {
      accountCode: INVENTORY_USAGE_EXPENSE_CODE,
      accountName: INVENTORY_USAGE_EXPENSE_NAME,
      debit: normalized,
      credit: 0,
    },
    {
      accountCode: inventory.code,
      accountName: inventory.name,
      debit: 0,
      credit: normalized,
    },
  ];

  assertJournalLinesBalanced(lines);
  return lines;
}