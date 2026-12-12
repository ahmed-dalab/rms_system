import { z } from "zod";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export const expenseAccountCodeSchema = z
  .string()
  .trim()
  .regex(/^5\d{3}$/, "Invalid expense category");

export const createExpenseSchema = z.object({
  accountCode: expenseAccountCodeSchema,
  amount: z.coerce
    .number()
    .positive("Amount must be greater than zero")
    .max(10_000_000, "Amount is too large"),
  entryDate: isoDate,
  description: z
    .string()
    .trim()
    .min(2, "Description is required")
    .max(240, "Description is too long"),
});