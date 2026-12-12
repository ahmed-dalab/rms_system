import { LEGACY_VAT_BPS } from "@/lib/constants/tax";
import { SettingsModel } from "@/server/db/models/settings.model";
import { withDb } from "@/server/db/with-db";
import type { RestaurantSettings } from "@/types/settings";

const SETTINGS_ID = "restaurant";

export async function getSettings(): Promise<RestaurantSettings> {
  return withDb(async () => {
    const doc = await SettingsModel.findById(SETTINGS_ID).lean();
    return {
      vatBps: doc?.vatBps ?? LEGACY_VAT_BPS,
      defaultWaiterTableId: doc?.defaultWaiterTableId?.toString() ?? null,
    };
  });
}

export async function saveSettings(settings: RestaurantSettings) {
  await withDb(async () => {
    await SettingsModel.updateOne(
      { _id: SETTINGS_ID },
      { $set: settings },
      { upsert: true, runValidators: true },
    );
  });
}
