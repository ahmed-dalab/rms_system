/** Expense GL codes live in the 5100–5999 range (dynamic categories). */
export function isExpenseAccountCode(code: string): boolean {
  return /^5\d{3}$/.test(code);
}