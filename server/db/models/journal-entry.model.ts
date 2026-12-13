import { Schema, model, models, type InferSchemaType } from "mongoose";

const journalLineSchema = new Schema(
  {
    accountCode: { type: String, required: true, trim: true },
    accountName: { type: String, required: true, trim: true },
    debit: { type: Number, required: true, min: 0, default: 0 },
    credit: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false },
);

const journalEntrySchema = new Schema(
  {
    entryDate: { type: Date, required: true, index: true },
    description: { type: String, required: true, trim: true },
    sourceType: {
      type: String,
      enum: ["order", "adjustment", "expense", "inventory"],
      required: true,
    },
    sourceId: {
      type: Schema.Types.ObjectId,
      default: null,
      index: true,
    },
    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    lines: {
      type: [journalLineSchema],
      required: true,
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length >= 2,
        message: "Journal entry requires at least two lines",
      },
    },
  },
  { timestamps: true },
);

journalEntrySchema.index({ sourceType: 1, sourceId: 1 });
journalEntrySchema.index({ sourceType: 1, entryDate: -1 });

export type JournalEntryDocument = InferSchemaType<typeof journalEntrySchema> & {
  _id: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const JournalEntryModel =
  models.JournalEntry ??
  model<JournalEntryDocument>("JournalEntry", journalEntrySchema);