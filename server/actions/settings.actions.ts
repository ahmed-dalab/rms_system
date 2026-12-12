"use server";

import { revalidatePath } from "next/cache";

import { parseVatPercent } from "@/lib/constants/tax";
import { requireRole } from "@/server/auth/guards";
import { saveSettings } from "@/server/db/repositories/settings.repository";
import { findTableById } from "@/server/db/repositories/table.repository";

export type SettingsState = {
  ok: boolean;
  message: string;
  field?: "vatPercent" | "defaultWaiterTableId";
};

export async function saveSettingsAction(
  _previous: SettingsState,
  form: FormData,
): Promise<SettingsState> {
  await requireRole("admin");
  const percent = form.get("vatPercent");
  const vatBps = typeof percent === "string" ? parseVatPercent(percent) : null;
  if (vatBps === null) {
    return { ok: false, field: "vatPercent", message: "Enter 0 to 100 with up to two decimal places." };
  }

  const id = form.get("defaultWaiterTableId");
  try {
    if (typeof id !== "string" || (id && (
      !/^[a-f\d]{24}$/i.test(id) || !(await findTableById(id))?.isActive
    ))) {
      return { ok: false, field: "defaultWaiterTableId", message: "Choose an active table or use the first available label." };
    }

    await saveSettings({ vatBps, defaultWaiterTableId: id || null });
  } catch {
    return { ok: false, message: "Could not save settings. Please try again." };
  }

  revalidatePath("/admin/settings");
  revalidatePath("/admin/pos");
  revalidatePath("/waiter/pos");
  return { ok: true, message: "Settings saved." };
}
