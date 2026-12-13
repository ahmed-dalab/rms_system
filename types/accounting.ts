export const ACCOUNT_TYPES = [
  "asset",
  "liability",
  "equity",
  "revenue",
  "expense",
] as const;

export type AccountType = (typeof ACCOUNT_TYPES)[number];

export type AccountDefinition = {
  code: string;
  name: string;
  type: AccountType;
  /** Balance sheet display order within section */
  sortOrder: number;
};

export type AccountBalanceRow = {
  accountCode: string;
  debit: number;
  credit: number;
};

export type JournalLineRecord = {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
};

export type JournalEntryRecord = {
  id: string;
  entryDate: string;
  description: string;
  sourceType: "order" | "adjustment" | "expense" | "inventory";
  sourceId: string | null;
  idempotencyKey: string;
  lines: JournalLineRecord[];
  createdAt: string;
};

export type BalanceSheetLine = {
  accountCode: string;
  accountName: string;
  amount: number;
};

export type BalanceSheetSection = {
  title: string;
  lines: BalanceSheetLine[];
  total: number;
};

export const CURRENT_PERIOD_NET_INCOME_CODE = "3999";

export type AccountLedgerActivity = {
  entryId: string;
  entryDate: string;
  description: string;
  sourceType: JournalEntryRecord["sourceType"];
  sourceId: string | null;
  debit: number;
  credit: number;
};

export type AccountLedgerDetail = {
  accountCode: string;
  accountName: string;
  accountType: AccountType | "computed";
  asOf: string;
  debitTotal: number;
  creditTotal: number;
  balance: number;
  activities: AccountLedgerActivity[];
  /** Set for computed equity lines (e.g. current-period net income). */
  note?: string;
  /** P&amp;L breakdown when `accountType` is computed. */
  pnlLines?: { accountCode: string; accountName: string; amount: number }[];
};

export type BalanceSheetReport = {
  asOf: string;
  assets: BalanceSheetSection;
  liabilities: BalanceSheetSection;
  equity: BalanceSheetSection;
  totalAssets: number;
  totalLiabilitiesAndEquity: number;
  balanced: boolean;
  /** Paid orders backfilled into journals during this request */
  backfilledOrders: number;
};

export type ExpenseRecord = {
  id: string;
  entryDate: string;
  accountCode: string;
  accountName: string;
  amount: number;
  description: string;
  createdAt: string;
};