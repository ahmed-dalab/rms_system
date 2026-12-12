import { z } from "zod";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export function parseBalanceSheetAsOf(
  value: string | undefined,
): Date {
  const fallback = new Date();
  const parsed = isoDate.safeParse(value);
  if (!parsed.success) {
    return fallback;
  }
  const [year, month, day] = parsed.data.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }
  return date;
}