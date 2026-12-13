export const ORDER_STATUSES = [
  "pending",
  "preparing",
  "served",
  "paid",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

import type { UserRole } from "@/types/roles";

export type OrderLineItemRecord = {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
};

export const ORDER_PAYMENT_METHODS = ["cash", "account"] as const;
export type OrderPaymentMethod = (typeof ORDER_PAYMENT_METHODS)[number];

export type OrderRecord = {
  id: string;
  tableId: string;
  tableLabel: string;
  customerId: string | null;
  customerName: string | null;
  paymentMethod: OrderPaymentMethod | null;
  /** User who created the order (admin or waiter). */
  waiterId: string;
  waiterName: string;
  takenByRole: UserRole;
  status: OrderStatus;
  items: OrderLineItemRecord[];
  subtotal: number;
  vatBps: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};
