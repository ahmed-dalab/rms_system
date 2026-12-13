import { DEFAULT_CURRENCY_CODE, isSupportedCurrencyCode } from "@/lib/constants/currency";
import { LEGACY_VAT_BPS } from "@/lib/constants/tax";
import { SettingsModel } from "@/server/db/models/settings.model";
import { withDb } from "@/server/db/with-db";
import { receiptBrandingFromDoc, receiptBrandingToDoc } from "@/lib/receipt/branding";
import type { RestaurantSettings } from "@/types/settings";

const SETTINGS_ID = "restaurant";

export async function getSettings(): Promise<RestaurantSettings> {
  return withDb(async () => {
    const doc = await SettingsModel.findById(SETTINGS_ID).lean();
    const rawCurrency = doc?.currencyCode ?? DEFAULT_CURRENCY_CODE;
    return {
      vatBps: doc?.vatBps ?? LEGACY_VAT_BPS,
      currencyCode: isSupportedCurrencyCode(rawCurrency) ? rawCurrency : DEFAULT_CURRENCY_CODE,
      defaultWaiterTableId: doc?.defaultWaiterTableId?.toString() ?? null,
      receipt: receiptBrandingFromDoc(doc),
    };
  });
}

export async function saveSettings(settings: RestaurantSettings) {
  const { receipt, ...core } = settings;
  await withDb(async () => {
    await SettingsModel.updateOne(
      { _id: SETTINGS_ID },
      { $set: { ...core, ...receiptBrandingToDoc(receipt) } },
      { upsert: true, runValidators: true },
    );
  });
}
