/** Shared currency formatter for POS and receipts. */
export const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatMoney(dollars: number): string {
  return moneyFormatter.format(dollars);
}

export function formatMoneyFromCents(cents: number): string {
  return moneyFormatter.format(cents / 100);
}

export function priceToCents(price: number): number {
  return Math.round(price * 100);
}

export function subtotalCentsFromLines(
  lines: { unitPriceCents: number; qty: number }[],
): number {
  return lines.reduce((sum, line) => sum + line.unitPriceCents * line.qty, 0);
}

export function vatCentsFromSubtotal(subtotalCents: number, vatBps: number): number {
  return Math.round((subtotalCents * vatBps) / 10_000);
}

export function totalCentsWithVat(subtotalCents: number, vatBps: number): number {
  return subtotalCents + vatCentsFromSubtotal(subtotalCents, vatBps);
}