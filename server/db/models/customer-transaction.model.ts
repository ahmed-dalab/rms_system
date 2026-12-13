import { Schema, model, models, type InferSchemaType } from "mongoose";

const customerTransactionSchema = new Schema(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    type: { type: String, enum: ["charge", "payment"], required: true },
    amount: { type: Number, required: true, min: 0.01 },
    description: { type: String, required: true, trim: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", default: null, index: true },
    entryDate: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);

export type CustomerTransactionDocument = InferSchemaType<
  typeof customerTransactionSchema
> & {
  _id: Schema.Types.ObjectId;
};

export const CustomerTransactionModel =
  models.CustomerTransaction ??
  model<CustomerTransactionDocument>("CustomerTransaction", customerTransactionSchema);