import { Schema, model, models } from "mongoose";

import { SUPPORTED_CURRENCY_CODES } from "@/lib/constants/currency";

const settingsSchema = new Schema(
  {
    _id: { type: String, required: true },
    vatBps: { type: Number, required: true, min: 0, max: 10_000, validate: Number.isInteger },
    currencyCode: { type: String, enum: SUPPORTED_CURRENCY_CODES, default: "USD" },
    defaultWaiterTableId: { type: Schema.Types.ObjectId, ref: "RestaurantTable", default: null },
    receiptRestaurantName: { type: String, trim: true, default: "", maxlength: 120 },
    receiptAddressLine1: { type: String, trim: true, default: "", maxlength: 120 },
    receiptAddressLine2: { type: String, trim: true, default: "", maxlength: 120 },
    receiptPhone: { type: String, trim: true, default: "", maxlength: 40 },
    receiptWebsite: { type: String, trim: true, default: "", maxlength: 120 },
    receiptFooterMessage: { type: String, trim: true, default: "Thank you", maxlength: 160 },
  },
  { timestamps: true },
);

export const SettingsModel =
  models.RestaurantSettings ?? model("RestaurantSettings", settingsSchema);
