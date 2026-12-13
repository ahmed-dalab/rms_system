import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export const customerFormSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Enter a valid email")
    .max(120)
    .optional()
    .or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;

export const customerIdSchema = z.object({
  id: z.string().min(1),
});

export const recordCustomerPaymentSchema = z.object({
  customerId: z.string().min(1),
  amount: z.coerce.number().positive("Amount must be greater than zero").max(10_000_000),
  entryDate: isoDate,
  description: z.string().trim().min(2).max(240),
});

export const recordCustomerChargeSchema = z.object({
  customerId: z.string().min(1),
  amount: z.coerce.number().positive("Amount must be greater than zero").max(10_000_000),
  entryDate: isoDate,
  description: z.string().trim().min(2).max(240),
});

export const customerTransactionIdSchema = z.object({
  id: z.string().min(1),
});