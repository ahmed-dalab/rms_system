import { Schema, model, models } from "mongoose";

const settingsSchema = new Schema(
  {
    _id: { type: String, required: true },
    vatBps: { type: Number, required: true, min: 0, max: 10_000, validate: Number.isInteger },
    defaultWaiterTableId: { type: Schema.Types.ObjectId, ref: "RestaurantTable", default: null },
  },
  { timestamps: true },
);

export const SettingsModel =
  models.RestaurantSettings ?? model("RestaurantSettings", settingsSchema);
