import { isValidOrderStatusTransition } from "@/lib/constants/order-flow";
import { priceToCents } from "@/lib/format-money";
import { ApiError } from "@/server/api/api-error";
import { findMenuItemsByIds } from "@/server/db/repositories/menu-item.repository";
import {
  createOrder,
  findOrderById,
  updateOrderStatus,
} from "@/server/db/repositories/order.repository";
import { getSettings } from "@/server/db/repositories/settings.repository";
import { findTableById } from "@/server/db/repositories/table.repository";
import { handleOrderAccountingOnStatusChange } from "@/server/services/order-accounting.service";
import type { OrderLineItemRecord, OrderRecord, OrderStatus } from "@/types/order";
import type { CreateOrderInput } from "@/validations/order.schema";

export async function createOrderRecord(
  input: CreateOrderInput,
  waiterId: string,
  expectedVatBps?: number,
): Promise<OrderRecord> {
  const menuItemIds = input.items.map((i) => i.menuItemId);
  const [table, menuItems, { vatBps }] = await Promise.all([
    findTableById(input.tableId),
    findMenuItemsByIds(menuItemIds),
    getSettings(),
  ]);
  if (expectedVatBps !== undefined && vatBps !== expectedVatBps) {
    throw new ApiError(409, "VAT changed. Review the updated total before sending again.");
  }
  if (!table || !table.isActive) {
    throw new ApiError(400, "Table is not available");
  }

  if (menuItems.length !== new Set(menuItemIds).size) {
    throw new ApiError(400, "One or more menu items are unavailable");
  }

  const menuMap = new Map(menuItems.map((m) => [m.id, m]));
  const lines: OrderLineItemRecord[] = [];
  let subtotalCents = 0;

  for (const line of input.items) {
    const menuItem = menuMap.get(line.menuItemId);
    if (!menuItem) {
      throw new ApiError(400, "Invalid menu item in order");
    }
    lines.push({
      menuItemId: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      quantity: line.quantity,
    });
    subtotalCents += priceToCents(menuItem.price) * line.quantity;
  }

  return createOrder({
    tableId: input.tableId,
    waiterId,
    items: lines,
    subtotal: subtotalCents / 100,
    vatBps,
    notes: input.notes?.trim() || null,
  });
}

export async function updateOrderStatusRecord(
  id: string,
  status: OrderStatus,
): Promise<OrderRecord> {
  const existing = await findOrderById(id);
  if (!existing) {
    throw new ApiError(404, "Order not found");
  }

  if (!isValidOrderStatusTransition(existing.status, status)) {
    throw new ApiError(400, "Invalid status transition");
  }

  const updated = await updateOrderStatus(id, status);
  if (!updated) {
    throw new ApiError(404, "Order not found");
  }

  await handleOrderAccountingOnStatusChange(existing, updated);
  return updated;
}
