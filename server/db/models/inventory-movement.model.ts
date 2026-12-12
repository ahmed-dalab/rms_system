import { Schema, model, models, type InferSchemaType } from "mongoose";

const inventoryMovementSchema = new Schema(
  {
    inventoryItemId: {
      type: Schema.Types.ObjectId,
      ref: "InventoryItem",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["purchase", "removal"],
      required: true,
      default: "purchase",
    },
    quantity: { type: Number, required: true, min: 0.001 },
    unitCost: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 },
    entryDate: { type: Date, required: true, index: true },
    description: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

export type InventoryMovementDocument = InferSchemaType<typeof inventoryMovementSchema> & {
  _id: Schema.Types.ObjectId;
};

export const InventoryMovementModel =
  models.InventoryMovement ??
  model<InventoryMovementDocument>("InventoryMovement", inventoryMovementSchema);