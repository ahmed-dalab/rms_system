"use server";

import { revalidatePath } from "next/cache";

import { recordAudit } from "@/server/audit/record-audit";
import { requireRole } from "@/server/auth/guards";
import {
  createCustomer,
  deleteCustomerTransaction,
  findCustomerById,
  recordCustomerPayment,
  recordManualCustomerCharge,
  updateCustomer,
} from "@/server/db/repositories/customer.repository";
import {
  customerFormSchema,
  customerIdSchema,
  customerTransactionIdSchema,
  recordCustomerChargeSchema,
  recordCustomerPaymentSchema,
} from "@/validations/customer.schema";

const ADMIN_CUSTOMERS_PATH = "/admin/customers";

function parseEntryDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export type CustomerActionState = {
  ok: boolean;
  message: string;
};

export async function createCustomerAction(
  _prev: CustomerActionState | undefined,
  formData: FormData,
): Promise<CustomerActionState> {
  try {
    const user = await requireRole("admin");
    const parsed = customerFormSchema.safeParse({
      name: formData.get("name"),
      phone: formData.get("phone") ?? "",
      email: formData.get("email") ?? "",
      notes: formData.get("notes") ?? "",
    });
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid customer" };
    }

    const customer = await createCustomer({
      name: parsed.data.name,
      phone: parsed.data.phone?.trim() || null,
      email: parsed.data.email?.trim() || null,
      notes: parsed.data.notes?.trim() || null,
    });

    await recordAudit({
      action: "customer.created",
      entityType: "customer",
      entityId: customer.id,
      summary: `Customer added · ${customer.name}`,
      actor: user,
    });

    revalidatePath(ADMIN_CUSTOMERS_PATH);
    revalidatePath("/admin/reports/audit");
    return { ok: true, message: "Customer added" };
  } catch {
    return { ok: false, message: "Failed to add customer" };
  }
}

export async function updateCustomerAction(
  _prev: CustomerActionState | undefined,
  formData: FormData,
): Promise<CustomerActionState> {
  try {
    const user = await requireRole("admin");
    const idResult = customerIdSchema.safeParse({ id: formData.get("id") });
    if (!idResult.success) {
      return { ok: false, message: "Invalid customer" };
    }

    const parsed = customerFormSchema.safeParse({
      name: formData.get("name"),
      phone: formData.get("phone") ?? "",
      email: formData.get("email") ?? "",
      notes: formData.get("notes") ?? "",
    });
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid customer" };
    }

    const updated = await updateCustomer(idResult.data.id, {
      name: parsed.data.name,
      phone: parsed.data.phone?.trim() || null,
      email: parsed.data.email?.trim() || null,
      notes: parsed.data.notes?.trim() || null,
    });
    if (!updated) {
      return { ok: false, message: "Customer not found" };
    }

    await recordAudit({
      action: "customer.updated",
      entityType: "customer",
      entityId: updated.id,
      summary: `Customer updated · ${updated.name}`,
      actor: user,
    });

    revalidatePath(ADMIN_CUSTOMERS_PATH);
    return { ok: true, message: "Customer saved" };
  } catch {
    return { ok: false, message: "Failed to save customer" };
  }
}

export async function recordCustomerPaymentAction(
  _prev: CustomerActionState | undefined,
  formData: FormData,
): Promise<CustomerActionState> {
  try {
    const user = await requireRole("admin");
    const parsed = recordCustomerPaymentSchema.safeParse({
      customerId: formData.get("customerId"),
      amount: formData.get("amount"),
      entryDate: formData.get("entryDate"),
      description: formData.get("description"),
    });
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid payment" };
    }

    const customer = await findCustomerById(parsed.data.customerId);
    if (!customer) {
      return { ok: false, message: "Customer not found" };
    }

    await recordCustomerPayment({
      customerId: parsed.data.customerId,
      amount: parsed.data.amount,
      entryDate: parseEntryDate(parsed.data.entryDate),
      description: parsed.data.description,
    });

    await recordAudit({
      action: "customer.payment",
      entityType: "customer",
      entityId: parsed.data.customerId,
      summary: `Payment recorded · ${customer.name}`,
      actor: user,
    });

    revalidatePath(ADMIN_CUSTOMERS_PATH);
    revalidatePath("/admin/reports/balance-sheet");
    revalidatePath("/admin/reports/audit");
    return { ok: true, message: "Payment recorded" };
  } catch (error) {
    if (error instanceof Error && error.message === "Payment exceeds balance due") {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Failed to record payment" };
  }
}

export async function recordCustomerChargeAction(
  _prev: CustomerActionState | undefined,
  formData: FormData,
): Promise<CustomerActionState> {
  try {
    const user = await requireRole("admin");
    const parsed = recordCustomerChargeSchema.safeParse({
      customerId: formData.get("customerId"),
      amount: formData.get("amount"),
      entryDate: formData.get("entryDate"),
      description: formData.get("description"),
    });
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid charge" };
    }

    const customer = await findCustomerById(parsed.data.customerId);
    if (!customer) {
      return { ok: false, message: "Customer not found" };
    }

    await recordManualCustomerCharge({
      customerId: parsed.data.customerId,
      amount: parsed.data.amount,
      entryDate: parseEntryDate(parsed.data.entryDate),
      description: parsed.data.description,
    });

    await recordAudit({
      action: "customer.charge",
      entityType: "customer",
      entityId: parsed.data.customerId,
      summary: `Charge recorded · ${customer.name}`,
      actor: user,
    });

    revalidatePath(ADMIN_CUSTOMERS_PATH);
    revalidatePath("/admin/reports/balance-sheet");
    revalidatePath("/admin/reports/audit");
    return { ok: true, message: "Charge recorded" };
  } catch {
    return { ok: false, message: "Failed to record charge" };
  }
}

export async function deleteCustomerTransactionAction(
  _prev: CustomerActionState | undefined,
  formData: FormData,
): Promise<CustomerActionState> {
  try {
    const user = await requireRole("admin");
    const parsed = customerTransactionIdSchema.safeParse({ id: formData.get("id") });
    if (!parsed.success) {
      return { ok: false, message: "Invalid transaction" };
    }

    const customer = await deleteCustomerTransaction(parsed.data.id);

    await recordAudit({
      action: "customer.transaction.deleted",
      entityType: "customer",
      entityId: customer.id,
      summary: `Customer ledger entry removed · ${customer.name}`,
      actor: user,
    });

    revalidatePath(ADMIN_CUSTOMERS_PATH);
    revalidatePath("/admin/reports/balance-sheet");
    revalidatePath("/admin/reports/audit");
    return { ok: true, message: "Entry removed" };
  } catch (error) {
    if (error instanceof Error && error.message) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Failed to remove entry" };
  }
}