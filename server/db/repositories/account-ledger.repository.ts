import {
  createAccountLookup,
  resolveAccount,
} from "@/lib/accounting/account-registry";
import {
  accountType,
  signedAccountBalance,
} from "@/lib/accounting/balances";
import { isExpenseAccountCode } from "@/lib/accounting/expense-account";
import { listExpenseCategories } from "@/server/db/repositories/expense-category.repository";
import {
  aggregateAccountBalancesAsOf,
  listJournalActivityForAccount,
} from "@/server/db/repositories/journal.repository";
import type { AccountLedgerDetail, AccountType } from "@/types/accounting";
import { CURRENT_PERIOD_NET_INCOME_CODE as NET_INCOME_CODE } from "@/types/accounting";

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function resolveType(
  lookup: ReturnType<typeof createAccountLookup>,
  code: string,
): AccountType | "computed" | null {
  if (code === NET_INCOME_CODE) {
    return "computed";
  }
  const def = resolveAccount(lookup, code);
  if (def) {
    return def.type;
  }
  if (isExpenseAccountCode(code)) {
    return "expense";
  }
  return null;
}

export async function getAccountLedgerDetail(
  accountCode: string,
  asOfDate: Date,
): Promise<AccountLedgerDetail | null> {
  const asOf = endOfDay(asOfDate);
  const asOfLabel = asOfDate.toISOString().slice(0, 10);
  const [categories, rows] = await Promise.all([
    listExpenseCategories(),
    aggregateAccountBalancesAsOf(asOf),
  ]);
  const lookup = createAccountLookup(categories);
  const type = resolveType(lookup, accountCode);
  if (!type) {
    return null;
  }

  if (accountCode === NET_INCOME_CODE) {
    const pnlLines: { accountCode: string; accountName: string; amount: number }[] =
      [];
    let revenueTotal = 0;
    let expenseTotal = 0;

    for (const row of rows) {
      const rowType = accountType(lookup, row.accountCode);
      if (rowType !== "revenue" && rowType !== "expense") {
        continue;
      }
      const def = resolveAccount(lookup, row.accountCode);
      const signed = signedAccountBalance(rowType, row.debit, row.credit);
      if (signed === 0) {
        continue;
      }
      if (rowType === "revenue") {
        revenueTotal += signed;
      } else {
        expenseTotal += signed;
      }
      pnlLines.push({
        accountCode: row.accountCode,
        accountName: def?.name ?? row.accountCode,
        amount: signed,
      });
    }
    pnlLines.sort((a, b) => a.accountCode.localeCompare(b.accountCode));
    const balance = Math.round((revenueTotal - expenseTotal) * 100) / 100;

    return {
      accountCode: NET_INCOME_CODE,
      accountName: "Current period net income",
      accountType: "computed",
      asOf: asOfLabel,
      debitTotal: 0,
      creditTotal: 0,
      balance,
      activities: [],
      note: "This line is calculated from revenue and expense accounts through the as-of date. It is not a separate ledger account.",
      pnlLines,
    };
  }

  const row = rows.find((r) => r.accountCode === accountCode);
  const def = resolveAccount(lookup, accountCode);
  const accountName = def?.name ?? accountCode;
  const debitTotal = row?.debit ?? 0;
  const creditTotal = row?.credit ?? 0;
  const balance = signedAccountBalance(type as AccountType, debitTotal, creditTotal);

  const activities = await listJournalActivityForAccount(accountCode, asOf);

  return {
    accountCode,
    accountName,
    accountType: type as AccountType,
    asOf: asOfLabel,
    debitTotal,
    creditTotal,
    balance,
    activities,
  };
}