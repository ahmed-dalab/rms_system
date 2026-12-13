"use server";

import { revalidatePath } from "next/cache";

import { isSupportedCurrencyCode } from "@/lib/constants/currency";
import { parseVatPercent } from "@/lib/constants/tax";
import { receiptBrandingToDoc } from "@/lib/receipt/branding";
import { recordAudit } from "@/server/audit/record-audit";
import { requireRole } from "@/server/auth/guards";
import { getSettings, saveSettings } from "@/server/db/repositories/settings.repository";
import { findTableById } from "@/server/db/repositories/table.repository";
import { EMPTY_RECEIPT_BRANDING } from "@/types/receipt-branding";

export type SettingsState = {
  ok: boolean;
  message: string;
  field?: keyof SettingsFormFields | "vatPercent";
};

type SettingsFormFields = {
  currencyCode: string;
  defaultWaiterTableId: string;
  receiptRestaurantName: string;
  receiptAddressLine1: string;
  receiptAddressLine2: string;
  receiptPhone: string;
  receiptWebsite: string;
  receiptFooterMessage: string;
};

function readReceiptFields(form: FormData) {
  const str = (key: keyof SettingsFormFields) =>
    typeof form.get(key) === "string" ? String(form.get(key)) : "";
  return {
    restaurantName: str("receiptRestaurantName"),
    addressLine1: str("receiptAddressLine1"),
    addressLine2: str("receiptAddressLine2"),
    phone: str("receiptPhone"),
    website: str("receiptWebsite"),
    footerMessage: str("receiptFooterMessage") || EMPTY_RECEIPT_BRANDING.footerMessage,
  };
}

export async function saveSettingsAction(
  _previous: SettingsState,
  form: FormData,
): Promise<SettingsState> {
  const user = await requireRole("admin");
  const before = await getSettings();
  const percent = form.get("vatPercent");
  const vatBps = typeof percent === "string" ? parseVatPercent(percent) : null;
  if (vatBps === null) {
    return { ok: false, field: "vatPercent", message: "Enter 0 to 100 with up to two decimal places." };
  }

  const currencyRaw = form.get("currencyCode");
  if (typeof currencyRaw !== "string" || !isSupportedCurrencyCode(currencyRaw)) {
    return { ok: false, field: "currencyCode", message: "Choose a supported currency." };
  }

  const id = form.get("defaultWaiterTableId");
  const receipt = readReceiptFields(form);
  try {
    if (typeof id !== "string" || (id && (
      !/^[a-f\d]{24}$/i.test(id) || !(await findTableById(id))?.isActive
    ))) {
      return { ok: false, field: "defaultWaiterTableId", message: "Choose an active table or use the first available label." };
    }

    await saveSettings({
      vatBps,
      currencyCode: currencyRaw,
      defaultWaiterTableId: id || null,
      receipt,
    });
    await recordAudit({
      action: "settings.updated",
      entityType: "settings",
      entityId: "restaurant",
      summary: "Restaurant settings saved",
      actor: user,
      metadata: {
        before,
        after: {
          vatBps,
          currencyCode: currencyRaw,
          defaultWaiterTableId: id || null,
          ...receiptBrandingToDoc(receipt),
        },
      },
    });
  } catch {
    return { ok: false, message: "Could not save settings. Please try again." };
  }

  revalidatePath("/admin/settings");
  revalidatePath("/admin/pos");
  revalidatePath("/waiter/pos");
  return { ok: true, message: "Settings saved." };
}