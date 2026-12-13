import type { SupportedCurrencyCode } from "@/lib/constants/currency";
import { formatMoney } from "@/lib/format-money";

export function formatReceiptLineLeft(
  name: string,
  quantity: number,
  unitPrice: number,
  currency: SupportedCurrencyCode,
): string {
  const upper = name.toUpperCase();
  if (quantity > 1) {
    return `${quantity} ${upper} @ ${formatMoney(unitPrice, currency)}`;
  }
  return upper;
}

export function formatReceiptLineRight(
  quantity: number,
  unitPrice: number,
  currency: SupportedCurrencyCode,
): string {
  return formatMoney(unitPrice * quantity, currency);
}

export function formatReceiptShortId(orderId: string): string {
  return `#R-${orderId.slice(-6).toUpperCase()}`;
}