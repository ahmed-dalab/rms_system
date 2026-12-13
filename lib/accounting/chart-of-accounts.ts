import type { AccountDefinition, AccountType } from "@/types/accounting";

export const CHART_OF_ACCOUNTS: AccountDefinition[] = [
  {
    code: "1000",
    name: "Cash",
    type: "asset",
    sortOrder: 10,
  },
  {
    code: "1100",
    name: "Accounts receivable",
    type: "asset",
    sortOrder: 15,
  },
  {
    code: "1200",
    name: "Inventory",
    type: "asset",
    sortOrder: 20,
  },
  {
    code: "2100",
    name: "VAT payable",
    type: "liability",
    sortOrder: 20,
  },
  {
    code: "3000",
    name: "Owner's equity",
    type: "equity",
    sortOrder: 10,
  },
  {
    code: "4000",
    name: "Sales revenue",
    type: "revenue",
    sortOrder: 10,
  },
];

const accountMap = new Map(CHART_OF_ACCOUNTS.map((a) => [a.code, a]));

export function getAccountDefinition(code: string): AccountDefinition | undefined {
  return accountMap.get(code);
}

export function getAccountsByType(type: AccountType): AccountDefinition[] {
  return CHART_OF_ACCOUNTS.filter((a) => a.type === type).sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
}