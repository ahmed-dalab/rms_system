export function balanceSheetAccountPath(accountCode: string, asOf: string) {
  return `/admin/reports/balance-sheet/account/${encodeURIComponent(accountCode)}?asOf=${encodeURIComponent(asOf)}`;
}

export function balanceSheetPath(asOf?: string) {
  if (!asOf) {
    return "/admin/reports/balance-sheet";
  }
  return `/admin/reports/balance-sheet?asOf=${encodeURIComponent(asOf)}`;
}