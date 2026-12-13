import { DEFAULT_CURRENCY_CODE, type SupportedCurrencyCode } from "@/lib/constants/currency";

const formatterCache = new Map<string, Intl.NumberFormat>();

export function getMoneyFormatter(currency: SupportedCurrencyCode = DEFAULT_CURRENCY_CODE) {
  let formatter = formatterCache.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    });
    formatterCache.set(currency, formatter);
  }
  return formatter;
}

/** @deprecated Use getMoneyFormatter(currency) — kept for imports expecting a single formatter. */
export const moneyFormatter = getMoneyFormatter(DEFAULT_CURRENCY_CODE);

export function formatMoney(
  dollars: number,
  currency: SupportedCurrencyCode = DEFAULT_CURRENCY_CODE,
): string {
  return getMoneyFormatter(currency).format(dollars);
}

export function formatMoneyFromCents(
  cents: number,
  currency: SupportedCurrencyCode = DEFAULT_CURRENCY_CODE,
): string {
  return getMoneyFormatter(currency).format(cents / 100);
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