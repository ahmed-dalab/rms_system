import {
  type AccountLookup,
  resolveAccount,
} from "@/lib/accounting/account-registry";
import { isExpenseAccountCode } from "@/lib/accounting/expense-account";
import type {
  AccountBalanceRow,
  AccountType,
  BalanceSheetReport,
  BalanceSheetSection,
} from "@/types/accounting";
import { CURRENT_PERIOD_NET_INCOME_CODE } from "@/types/accounting";

/** Signed balance for display (positive = normal balance for account type). */
export function signedAccountBalance(
  type: AccountType,
  debit: number,
  credit: number,
): number {
  const net = Math.round((debit - credit) * 100) / 100;
  switch (type) {
    case "asset":
    case "expense":
      return net;
    case "liability":
    case "equity":
    case "revenue":
      return Math.round((credit - debit) * 100) / 100;
    default:
      return net;
  }
}

export function accountType(lookup: AccountLookup, code: string): AccountType | null {
  const def = resolveAccount(lookup, code);
  if (def) {
    return def.type;
  }
  if (isExpenseAccountCode(code)) {
    return "expense";
  }
  return null;
}

function buildSection(
  title: string,
  rows: AccountBalanceRow[],
  types: AccountType[],
  lookup: AccountLookup,
): BalanceSheetSection {
  const typeSet = new Set(types);

  const lines = rows
    .map((row) => {
      const type = accountType(lookup, row.accountCode);
      if (!type || !typeSet.has(type)) {
        return null;
      }
      const def = resolveAccount(lookup, row.accountCode);
      const amount = signedAccountBalance(type, row.debit, row.credit);
      if (amount === 0) {
        return null;
      }
      return {
        accountCode: row.accountCode,
        accountName: def?.name ?? row.accountCode,
        amount,
      };
    })
    .filter((line): line is NonNullable<typeof line> => line !== null)
    .sort((a, b) => a.accountCode.localeCompare(b.accountCode));

  const total = Math.round(lines.reduce((sum, l) => sum + l.amount, 0) * 100) / 100;

  return { title, lines, total };
}

export function buildBalanceSheetReport(
  asOf: string,
  rows: AccountBalanceRow[],
  lookup: AccountLookup,
): Omit<BalanceSheetReport, "backfilledOrders"> {
  const assets = buildSection("Assets", rows, ["asset"], lookup);
  const liabilities = buildSection("Liabilities", rows, ["liability"], lookup);

  const equityAccounts = buildSection("Equity", rows, ["equity"], lookup);
  const revenueTotal = rows
    .filter((r) => accountType(lookup, r.accountCode) === "revenue")
    .reduce(
      (sum, r) => sum + signedAccountBalance("revenue", r.debit, r.credit),
      0,
    );
  const expenseTotal = rows
    .filter((r) => accountType(lookup, r.accountCode) === "expense")
    .reduce(
      (sum, r) => sum + signedAccountBalance("expense", r.debit, r.credit),
      0,
    );
  const currentPeriodNet =
    Math.round((revenueTotal - expenseTotal) * 100) / 100;

  const equityLines = [...equityAccounts.lines];
  if (currentPeriodNet !== 0) {
    equityLines.push({
      accountCode: CURRENT_PERIOD_NET_INCOME_CODE,
      accountName: "Current period net income",
      amount: currentPeriodNet,
    });
  }
  equityLines.sort((a, b) => a.accountCode.localeCompare(b.accountCode));

  const equityTotal =
    Math.round(equityLines.reduce((sum, l) => sum + l.amount, 0) * 100) / 100;

  const equity: BalanceSheetSection = {
    title: "Equity",
    lines: equityLines,
    total: equityTotal,
  };

  const totalAssets = assets.total;
  const totalLiabilitiesAndEquity =
    Math.round((liabilities.total + equity.total) * 100) / 100;
  const balanced =
    Math.abs(totalAssets - totalLiabilitiesAndEquity) < 0.01;

  return {
    asOf,
    assets,
    liabilities,
    equity,
    totalAssets,
    totalLiabilitiesAndEquity,
    balanced,
  };
}

export function assertJournalLinesBalanced(
  lines: { debit: number; credit: number }[],
): void {
  const debit = lines.reduce((s, l) => s + l.debit, 0);
  const credit = lines.reduce((s, l) => s + l.credit, 0);
  if (Math.abs(debit - credit) >= 0.01) {
    throw new Error("Journal entry lines must balance");
  }
}