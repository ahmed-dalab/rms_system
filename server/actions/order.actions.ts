"use server";

import { revalidatePath } from "next/cache";

import { authenticated } from "@/server/auth/authenticated";
import { isValidOrderStatusTransition } from "@/lib/constants/order-flow";
import { ApiError } from "@/server/api/api-error";
import { recordAudit } from "@/server/audit/record-audit";
import { getSettings } from "@/server/db/repositories/settings.repository";
import { findOrderById } from "@/server/db/repositories/order.repository";
import { createOrderRecord, updateOrderStatusRecord } from "@/server/services/order.service";
import type { OrderStatus } from "@/types/order";
import type { ReceiptBranding } from "@/types/receipt-branding";
import type { UserRole } from "@/types/roles";
import {
  createOrderSchema,
  orderIdSchema,
  updateOrderStatusSchema,
} from "@/validations/order.schema";

const WAITER_ORDERS_PATH = "/waiter/orders";
const WAITER_POS_PATH = "/waiter/pos";
const ADMIN_ORDERS_PATH = "/admin/orders";
const ADMIN_POS_PATH = "/admin/pos";

async function assertOrderManager() {
  const user = await authenticated();
  const allowed: UserRole[] = ["waiter", "admin"];
  if (!allowed.includes(user.role)) {
    throw new Error("Unauthorized");
  }
  return user;
}

function revalidateOrderPaths(orderId: string) {
  revalidatePath(WAITER_ORDERS_PATH);
  revalidatePath(WAITER_POS_PATH);
  revalidatePath(ADMIN_ORDERS_PATH);
  revalidatePath(ADMIN_POS_PATH);
  revalidatePath(`/waiter/orders/${orderId}`);
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/waiter");
  revalidatePath("/admin");
  revalidatePath("/admin/reports");
  revalidatePath("/admin/reports/balance-sheet");
  revalidatePath("/admin/reports/audit");
  revalidatePath("/admin/customers");
}

export type OrderActionState = {
  ok: boolean;
  message: string;
  orderId?: string;
};

export async function createOrderAction(
  _prev: OrderActionState | undefined,
  formData: FormData,
): Promise<OrderActionState> {
  try {
    const user = await assertOrderManager();

    const itemsRaw = formData.get("items");
    let itemsJson: unknown = [];
    if (typeof itemsRaw === "string" && itemsRaw.trim()) {
      itemsJson = JSON.parse(itemsRaw);
    }

    const parsed = createOrderSchema.safeParse({
      tableId: formData.get("tableId"),
      customerId: formData.get("customerId") ?? "",
      notes: formData.get("notes") ?? "",
      items: itemsJson,
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid order",
      };
    }

    const expectedVatBps = Number(formData.get("vatBps") ?? NaN);
    const order = await createOrderRecord(parsed.data, user.id, expectedVatBps);

    revalidateOrderPaths(order.id);

    await recordAudit({
      action: "order.created",
      entityType: "order",
      entityId: order.id,
      summary: `Order created · ${order.tableLabel}`,
      actor: user,
    });

    return {
      ok: true,
      message: "Order taken",
      orderId: order.id,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 409) {
        revalidatePath(WAITER_POS_PATH);
        revalidatePath(ADMIN_POS_PATH);
      }
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Failed to create order" };
  }
}

export async function updateOrderStatusAction(
  _prev: OrderActionState | undefined,
  formData: FormData,
): Promise<OrderActionState> {
  try {
    const user = await assertOrderManager();

    const parsed = updateOrderStatusSchema.safeParse({
      id: formData.get("id"),
      status: formData.get("status"),
      paymentMethod: formData.get("paymentMethod") || undefined,
      customerId: formData.get("customerId") ?? "",
    });

    if (!parsed.success) {
      return {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid request",
      };
    }

    const existing = await findOrderById(parsed.data.id);
    if (!existing) {
      return { ok: false, message: "Order not found" };
    }

    const nextStatus = parsed.data.status as OrderStatus;
    if (!isValidOrderStatusTransition(existing.status, nextStatus)) {
      return { ok: false, message: "Invalid status change" };
    }

    await updateOrderStatusRecord(parsed.data.id, nextStatus, {
      paymentMethod: parsed.data.paymentMethod,
      customerId: parsed.data.customerId || null,
    });

    revalidateOrderPaths(parsed.data.id);

    await recordAudit({
      action: `order.${nextStatus}`,
      entityType: "order",
      entityId: parsed.data.id,
      summary: `Order ${nextStatus} · ${existing.tableLabel}`,
      actor: user,
    });

    return { ok: true, message: "Order updated" };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Failed to update order" };
  }
}

export type OrderReceiptData = {
  id: string;
  tableLabel: string;
  customerName: string | null;
  waiterName: string;
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  vatBps: number;
  notes: string | null;
  createdAt: string;
  currencyCode: string;
  branding: ReceiptBranding;
};

export async function getOrderReceiptAction(orderId: string): Promise<OrderReceiptData | null> {
  await assertOrderManager();
  const [order, settings] = await Promise.all([findOrderById(orderId), getSettings()]);
  if (!order) {
    return null;
  }
  return {
    id: order.id,
    tableLabel: order.tableLabel,
    customerName: order.customerName,
    waiterName: order.waiterName,
    items: order.items,
    subtotal: order.subtotal,
    vatBps: order.vatBps,
    notes: order.notes,
    createdAt: order.createdAt,
    currencyCode: settings.currencyCode,
    branding: settings.receipt,
  };
}

export async function cancelOrderAction(
  _prev: OrderActionState | undefined,
  formData: FormData,
): Promise<OrderActionState> {
  const idResult = orderIdSchema.safeParse({ id: formData.get("id") });
  if (!idResult.success) {
    return { ok: false, message: "Invalid order" };
  }

  const fd = new FormData();
  fd.set("id", idResult.data.id);
  fd.set("status", "cancelled");
  return updateOrderStatusAction(undefined, fd);
}
