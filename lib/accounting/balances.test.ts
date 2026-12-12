import { describe, expect, it } from "vitest";

import { createAccountLookup } from "@/lib/accounting/account-registry";
import {
  assertJournalLinesBalanced,
  buildBalanceSheetReport,
  signedAccountBalance,
} from "@/lib/accounting/balances";

const lookup = createAccountLookup([
  { code: "5100", name: "Salaries & wages" },
]);

describe("signedAccountBalance", () => {
  it("treats assets as debit-normal", () => {
    expect(signedAccountBalance("asset", 100, 20)).toBe(80);
  });

  it("treats liabilities as credit-normal", () => {
    expect(signedAccountBalance("liability", 0, 5)).toBe(5);
  });
});

describe("buildBalanceSheetReport", () => {
  it("balances a simple cash sale with VAT", () => {
    const rows = [
      { accountCode: "1000", debit: 10.5, credit: 0 },
      { accountCode: "4000", debit: 0, credit: 10 },
      { accountCode: "2100", debit: 0, credit: 0.5 },
    ];
    const report = buildBalanceSheetReport("2026-12-11", rows, lookup);
    expect(report.totalAssets).toBe(10.5);
    expect(report.liabilities.total).toBe(0.5);
    expect(report.equity.lines.some((l) => l.accountName.includes("net income"))).toBe(
      true,
    );
    expect(report.balanced).toBe(true);
  });

  it("reduces equity via expenses in net income", () => {
    const rows = [
      { accountCode: "1000", debit: 100, credit: 90 },
      { accountCode: "4000", debit: 0, credit: 100 },
      { accountCode: "5100", debit: 90, credit: 0 },
    ];
    const report = buildBalanceSheetReport("2026-12-11", rows, lookup);
    expect(report.totalAssets).toBe(10);
    const netIncome = report.equity.lines.find((l) =>
      l.accountName.includes("net income"),
    );
    expect(netIncome?.amount).toBe(10);
    expect(report.balanced).toBe(true);
  });
});

describe("assertJournalLinesBalanced", () => {
  it("accepts balanced lines", () => {
    expect(() =>
      assertJournalLinesBalanced([
        { debit: 10, credit: 0 },
        { debit: 0, credit: 10 },
      ]),
    ).not.toThrow();
  });
});