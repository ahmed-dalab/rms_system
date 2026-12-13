import { z } from "zod";

import { SUPPORTED_CURRENCY_CODES } from "@/lib/constants/currency";
import { parseVatPercent } from "@/lib/constants/tax";

const receiptLine = z.string().trim().max(120);
const receiptFooter = z.string().trim().max(160);

export const settingsFormSchema = z.object({
  vatPercent: z
    .string()
    .refine((value) => parseVatPercent(value) !== null, {
      message: "Enter 0 to 100 with up to two decimal places.",
    }),
  currencyCode: z.enum(SUPPORTED_CURRENCY_CODES),
  defaultWaiterTableId: z.string(),
  receiptRestaurantName: receiptLine,
  receiptAddressLine1: receiptLine,
  receiptAddressLine2: receiptLine,
  receiptPhone: z.string().trim().max(40),
  receiptWebsite: receiptLine,
  receiptFooterMessage: receiptFooter,
});

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;