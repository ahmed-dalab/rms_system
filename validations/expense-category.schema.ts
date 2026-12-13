import { z } from "zod";

export const expenseCategoryNameSchema = z
  .string()
  .trim()
  .min(2, "Name is required")
  .max(80, "Name is too long");

export const expenseCategoryFormSchema = z.object({
  name: expenseCategoryNameSchema,
});

export type ExpenseCategoryFormValues = z.infer<typeof expenseCategoryFormSchema>;