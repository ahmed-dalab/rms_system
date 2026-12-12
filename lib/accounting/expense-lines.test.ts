import { describe, expect, it } from "vitest";

import { buildCashExpenseJournalLines } from "@/lib/accounting/expense-lines";

describe("buildCashExpenseJournalLines", () => {
  it("debits utilities and credits cash", () => {
    const lines = buildCashExpenseJournalLines(
      { code: "5200", name: "Utilities" },
      150,
    );
    expect(lines).toHaveLength(2);
    const utilities = lines.find((l) => l.accountCode === "5200");
    const cash = lines.find((l) => l.accountCode === "1000");
    expect(utilities?.debit).toBe(150);
    expect(cash?.credit).toBe(150);
  });
});