import { z } from "zod";

import { INVENTORY_UNITS } from "@/types/inventory";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export const inventoryItemFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  unit: z.enum(INVENTORY_UNITS, { message: "Choose a unit" }),
});

export const inventoryItemIdSchema = z.object({
  id: z.string().min(1),
});

export const recordInventoryRemovalSchema = z.object({
  inventoryItemId: z.string().min(1, "Select an item"),
  quantity: z.coerce
    .number()
    .positive("Quantity must be greater than zero")
    .max(1_000_000),
  entryDate: isoDate,
  description: z
    .string()
    .trim()
    .min(2, "Description is required")
    .max(240, "Description is too long"),
});

export const recordInventoryPurchaseSchema = z.object({
  inventoryItemId: z.string().min(1, "Select an item"),
  quantity: z.coerce
    .number()
    .positive("Quantity must be greater than zero")
    .max(1_000_000),
  unitCost: z.coerce
    .number()
    .min(0, "Unit cost cannot be negative")
    .max(1_000_000, "Unit cost is too large"),
  entryDate: isoDate,
  description: z
    .string()
    .trim()
    .min(2, "Description is required")
    .max(240, "Description is too long"),
});