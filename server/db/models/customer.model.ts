import { Schema, model, models, type InferSchemaType } from "mongoose";

const customerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: null },
    email: { type: String, trim: true, lowercase: true, default: null },
    notes: { type: String, trim: true, default: null },
    balanceDue: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true },
);

customerSchema.index({ name: 1 });
customerSchema.index({ phone: 1 }, { sparse: true });

export type CustomerDocument = InferSchemaType<typeof customerSchema> & {
  _id: Schema.Types.ObjectId;
};

export const CustomerModel =
  models.Customer ?? model<CustomerDocument>("Customer", customerSchema);