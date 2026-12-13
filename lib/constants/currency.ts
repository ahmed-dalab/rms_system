/** ISO 4217 codes supported in restaurant settings. */
export const SUPPORTED_CURRENCY_CODES = [
  "USD",
  "EUR",
  "GBP",
  "SOS",
  "ETB",
  "KES",
  "AED",
  "SAR",
] as const;

export type SupportedCurrencyCode = (typeof SUPPORTED_CURRENCY_CODES)[number];

export const DEFAULT_CURRENCY_CODE: SupportedCurrencyCode = "USD";

export function isSupportedCurrencyCode(value: string): value is SupportedCurrencyCode {
  return (SUPPORTED_CURRENCY_CODES as readonly string[]).includes(value);
}