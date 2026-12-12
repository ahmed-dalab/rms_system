import { expect, it } from "vitest";

import {
  INVENTORY_USAGE_EXPENSE_CODE,
  buildCashInventoryPurchaseJournalLines,
  buildInventoryRemovalJournalLines,
} from "@/lib/accounting/inventory-lines";

it("books a cash inventory purchase to the inventory asset", () => {
  const lines = buildCashInventoryPurchaseJournalLines(42.5);
  expect(lines).toEqual([
    { accountCode: "1200", accountName: "Inventory", debit: 42.5, credit: 0 },
    { accountCode: "1000", accountName: "Cash", debit: 0, credit: 42.5 },
  ]);
});

it("books a stock removal to inventory usage expense", () => {
  const lines = buildInventoryRemovalJournalLines(12);
  expect(lines).toEqual([
    {
      accountCode: INVENTORY_USAGE_EXPENSE_CODE,
      accountName: "Inventory usage",
      debit: 12,
      credit: 0,
    },
    { accountCode: "1200", accountName: "Inventory", debit: 0, credit: 12 },
  ]);
});