"use server";

import { revalidatePath } from "next/cache";

import { authenticated } from "@/server/auth/authenticated";
import {
  createInventoryItem,
  recordInventoryPurchase,
  recordInventoryRemoval,
} from "@/server/db/repositories/inventory.repository";
import {
  inventoryItemFormSchema,
  recordInventoryPurchaseSchema,
  recordInventoryRemovalSchema,
} from "@/validations/inventory.schema";

const ADMIN_INVENTORY_PATH = "/admin/inventory";

async function assertAdmin() {
  const user = await authenticated();
  if (user.role !== "admin") {
    throw new Error("Unauthorized");
  }
  return user;
}

function parseEntryDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export type InventoryActionState = {
  ok: boolean;
  message: string;
};

export async function createInventoryItemAction(
  _prev: InventoryActionState | undefined,
  formData: FormData,
): Promise<InventoryActionState> {
  try {
    await assertAdmin();

    const parsed = inventoryItemFormSchema.safeParse({
      name: formData.get("name"),
      unit: formData.get("unit"),
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid item",
      };
    }

    await createInventoryItem(parsed.data);

    revalidatePath(ADMIN_INVENTORY_PATH);
    revalidatePath("/admin/reports/balance-sheet");

    return { ok: true, message: "Item added" };
  } catch {
    return { ok: false, message: "Failed to add item (name may already exist)" };
  }
}

export async function recordInventoryPurchaseAction(
  _prev: InventoryActionState | undefined,
  formData: FormData,
): Promise<InventoryActionState> {
  try {
    await assertAdmin();

    const parsed = recordInventoryPurchaseSchema.safeParse({
      inventoryItemId: formData.get("inventoryItemId"),
      quantity: formData.get("quantity"),
      unitCost: formData.get("unitCost"),
      entryDate: formData.get("entryDate"),
      description: formData.get("description"),
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid purchase",
      };
    }

    await recordInventoryPurchase({
      inventoryItemId: parsed.data.inventoryItemId,
      quantity: parsed.data.quantity,
      unitCost: parsed.data.unitCost,
      entryDate: parseEntryDate(parsed.data.entryDate),
      description: parsed.data.description,
    });

    revalidatePath(ADMIN_INVENTORY_PATH);
    revalidatePath("/admin/reports/balance-sheet");

    return { ok: true, message: "Purchase recorded" };
  } catch {
    return { ok: false, message: "Failed to record purchase" };
  }
}

export async function recordInventoryRemovalAction(
  _prev: InventoryActionState | undefined,
  formData: FormData,
): Promise<InventoryActionState> {
  try {
    await assertAdmin();

    const parsed = recordInventoryRemovalSchema.safeParse({
      inventoryItemId: formData.get("inventoryItemId"),
      quantity: formData.get("quantity"),
      entryDate: formData.get("entryDate"),
      description: formData.get("description"),
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid removal",
      };
    }

    await recordInventoryRemoval({
      inventoryItemId: parsed.data.inventoryItemId,
      quantity: parsed.data.quantity,
      entryDate: parseEntryDate(parsed.data.entryDate),
      description: parsed.data.description,
    });

    revalidatePath(ADMIN_INVENTORY_PATH);
    revalidatePath("/admin/reports/balance-sheet");

    return { ok: true, message: "Stock removed" };
  } catch (error) {
    if (error instanceof Error && error.message === "Not enough stock on hand") {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Failed to remove stock" };
  }
}