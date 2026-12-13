"use client";

import { createContext, useContext, useMemo } from "react";

import {
  DEFAULT_CURRENCY_CODE,
  type SupportedCurrencyCode,
} from "@/lib/constants/currency";
import { formatMoney, formatMoneyFromCents } from "@/lib/format-money";

const CurrencyContext = createContext<SupportedCurrencyCode>(DEFAULT_CURRENCY_CODE);

export function CurrencyProvider({
  currency,
  children,
}: {
  currency: SupportedCurrencyCode;
  children: React.ReactNode;
}) {
  return (
    <CurrencyContext.Provider value={currency}>{children}</CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}

export function useMoneyFormatters() {
  const currency = useCurrency();
  return useMemo(
    () => ({
      currency,
      formatMoney: (amount: number) => formatMoney(amount, currency),
      formatMoneyFromCents: (cents: number) => formatMoneyFromCents(cents, currency),
    }),
    [currency],
  );
}