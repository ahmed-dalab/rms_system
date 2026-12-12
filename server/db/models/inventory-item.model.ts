import { Schema, model, models, type InferSchemaType } from "mongoose";

import { INVENTORY_UNITS } from "@/types/inventory";

const inventoryItemSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    unit: { type: String, enum: INVENTORY_UNITS, required: true },
    quantityOnHand: { type: Number, required: true, min: 0, default: 0 },
    averageUnitCost: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true },
);

export type InventoryItemDocument = InferSchemaType<typeof inventoryItemSchema> & {
  _id: Schema.Types.ObjectId;
};

export const InventoryItemModel =
  models.InventoryItem ??
  model<InventoryItemDocument>("InventoryItem", inventoryItemSchema);