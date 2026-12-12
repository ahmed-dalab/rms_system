import { CHART_OF_ACCOUNTS } from "@/lib/accounting/chart-of-accounts";
import type { AccountDefinition } from "@/types/accounting";
import type { ExpenseCategoryRecord } from "@/types/expense-category";

export type AccountLookup = Map<string, AccountDefinition>;

export function createAccountLookup(
  expenseCategories: Pick<ExpenseCategoryRecord, "code" | "name">[],
): AccountLookup {
  const lookup: AccountLookup = new Map(
    CHART_OF_ACCOUNTS.map((account) => [account.code, account]),
  );

  for (const category of expenseCategories) {
    lookup.set(category.code, {
      code: category.code,
      name: category.name,
      type: "expense",
      sortOrder: 0,
    });
  }

  return lookup;
}

export function resolveAccount(
  lookup: AccountLookup,
  code: string,
): AccountDefinition | undefined {
  return lookup.get(code);
}