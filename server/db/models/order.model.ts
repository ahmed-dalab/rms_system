import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

import "@/server/db/models/customer.model";

import { ORDER_STATUSES } from "@/types/order";

const orderLineItemSchema = new Schema(
  {
    menuItemId: {
      type: Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
    },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    tableId: {
      type: Schema.Types.ObjectId,
      ref: "RestaurantTable",
      required: true,
      index: true,
    },
    waiterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending",
      index: true,
    },
    items: {
      type: [orderLineItemSchema],
      required: true,
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length > 0,
        message: "Order must have at least one item",
      },
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    vatBps: {
      type: Number,
      required: true,
      immutable: true,
      min: 0,
      max: 10_000,
      validate: Number.isInteger,
    },
    notes: {
      type: String,
      trim: true,
      default: null,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "account"],
      default: null,
    },
  },
  { timestamps: true },
);

export type OrderDocument = InferSchemaType<typeof orderSchema> & {
  _id: Schema.Types.ObjectId;
};

const ORDER_MODEL_NAME = "Order";

/** Dev HMR can keep a stale compiled model missing newer paths (e.g. customerId). */
if (
  models[ORDER_MODEL_NAME] &&
  !models[ORDER_MODEL_NAME].schema.path("customerId")
) {
  mongoose.deleteModel(ORDER_MODEL_NAME);
}

export const OrderModel =
  models[ORDER_MODEL_NAME] ?? model<OrderDocument>(ORDER_MODEL_NAME, orderSchema);
