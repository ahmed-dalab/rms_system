import { Schema, model, models, type InferSchemaType } from "mongoose";

const expenseCategorySchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^5\d{3}$/,
    },
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
  },
  { timestamps: true },
);

export type ExpenseCategoryDocument = InferSchemaType<
  typeof expenseCategorySchema
> & {
  _id: Schema.Types.ObjectId;
  createdAt: Date;
};

export const ExpenseCategoryModel =
  models.ExpenseCategory ??
  model<ExpenseCategoryDocument>("ExpenseCategory", expenseCategorySchema);