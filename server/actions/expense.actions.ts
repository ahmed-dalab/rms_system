"use server";

import { revalidatePath } from "next/cache";

import { authenticated } from "@/server/auth/authenticated";
import { createExpenseCategory } from "@/server/db/repositories/expense-category.repository";
import { createExpense } from "@/server/db/repositories/expense.repository";
import { expenseCategoryNameSchema } from "@/validations/expense-category.schema";
import { createExpenseSchema } from "@/validations/expense.schema";

const ADMIN_EXPENSES_PATH = "/admin/expenses";

async function assertAdmin() {
  const user = await authenticated();
  if (user.role !== "admin") {
    throw new Error("Unauthorized");
  }
  return user;
}

function parseEntryDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  return date;
}

export type ExpenseActionState = {
  ok: boolean;
  message: string;
};

export type ExpenseCategoryActionState = {
  ok: boolean;
  message: string;
  categoryCode?: string;
};

export async function createExpenseAction(
  _prev: ExpenseActionState | undefined,
  formData: FormData,
): Promise<ExpenseActionState> {
  try {
    await assertAdmin();

    const parsed = createExpenseSchema.safeParse({
      accountCode: formData.get("accountCode"),
      amount: formData.get("amount"),
      entryDate: formData.get("entryDate"),
      description: formData.get("description"),
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid expense",
      };
    }

    await createExpense({
      accountCode: parsed.data.accountCode,
      amount: parsed.data.amount,
      entryDate: parseEntryDate(parsed.data.entryDate),
      description: parsed.data.description,
    });

    revalidatePath(ADMIN_EXPENSES_PATH);
    revalidatePath("/admin/reports/balance-sheet");

    return { ok: true, message: "Expense recorded" };
  } catch {
    return { ok: false, message: "Failed to record expense" };
  }
}

export async function createExpenseCategoryAction(
  _prev: ExpenseCategoryActionState | undefined,
  formData: FormData,
): Promise<ExpenseCategoryActionState> {
  try {
    await assertAdmin();

    const parsed = expenseCategoryNameSchema.safeParse(formData.get("name"));
    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid name",
      };
    }

    const category = await createExpenseCategory(parsed.data);
    revalidatePath(ADMIN_EXPENSES_PATH);

    return {
      ok: true,
      message: "Category added",
      categoryCode: category.code,
    };
  } catch {
    return {
      ok: false,
      message: "Failed to add category (name may already exist)",
    };
  }
}