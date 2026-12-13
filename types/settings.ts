import type { SupportedCurrencyCode } from "@/lib/constants/currency";
import type { ReceiptBranding } from "@/types/receipt-branding";

export type RestaurantSettings = {
  vatBps: number;
  currencyCode: SupportedCurrencyCode;
  defaultWaiterTableId: string | null;
  receipt: ReceiptBranding;
};
