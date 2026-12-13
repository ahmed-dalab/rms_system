export const queryKeys = {
  orderReceipt: (orderId: string) => ["order-receipt", orderId] as const,
  accountLedger: (accountCode: string, asOf: string) =>
    ["account-ledger", accountCode, asOf] as const,
};