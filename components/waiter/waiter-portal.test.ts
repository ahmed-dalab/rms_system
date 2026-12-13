import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { PosTerminal } from "@/components/waiter/pos/pos-terminal.client";
import { WaiterNav } from "@/components/waiter/waiter-nav.client";
import { WaiterOrders } from "@/components/waiter/waiter-orders.client";
import type { MenuItemRecord } from "@/types/menu-item";
import type { OrderRecord } from "@/types/order";
import type { TableRecord } from "@/types/table";

vi.mock("@/server/actions/order.actions", () => ({ createOrderAction: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/waiter/orders/123",
  useRouter: () => ({ replace: vi.fn() }),
}));

const createdAt = "2026-12-12T12:00:00Z";
const timestamps = { createdAt, updatedAt: createdAt };
const settings = {
  vatBps: 750,
  defaultWaiterTableId: null,
  currencyCode: "USD" as const,
  receipt: {
    restaurantName: "",
    addressLine1: "",
    addressLine2: "",
    phone: "",
    website: "",
    footerMessage: "Thank you",
  },
};
const customers: { id: string; name: string }[] = [];
const tables: TableRecord[] = [
  { id: "1", label: "Table 1", capacity: 2, isActive: true, ...timestamps },
  { id: "2", label: "2", capacity: 4, isActive: true, ...timestamps },
];
const menuItems: MenuItemRecord[] = [{
  id: "dish", name: "Pasta", imageUrl: null, description: null, price: 10,
  categoryId: "main", categoryName: "Mains", sortOrder: 0, isAvailable: true,
  ...timestamps,
}];
const order: OrderRecord = {
  id: "123", tableId: "1", tableLabel: "Table 1", status: "pending",
  waiterId: "staff", waiterName: "Sam", takenByRole: "waiter", subtotal: 20, vatBps: 500, notes: null,
  items: [{ menuItemId: "dish", name: "Pasta", price: 10, quantity: 2 }],
  customerId: null,
  customerName: null,
  paymentMethod: null,
  ...timestamps,
};

describe("waiter portal", () => {
  it("opens the menu with the first active label selected even when busy", () => {
    const html = renderToStaticMarkup(createElement(PosTerminal, {
      portal: "waiter", tables: [{ ...tables[0], label: "Takeaway" }, tables[1]],
      menuItems, busyTableIds: ["1"], settings, customers,
    }));
    expect(html).toContain("Add Pasta");
    expect(html).toContain("pos-order-form");
    expect(html).toMatch(/<input(?=[^>]*name="tableId")(?=[^>]*value="1")/);
    expect(html).toContain("Takeaway");
    expect(html).not.toContain("Table Takeaway");
    expect(html).not.toContain("Choose a table");
  });

  it("uses the configured active table and VAT, falling back if the table is removed", () => {
    const props = {
      portal: "waiter" as const, tables, menuItems, busyTableIds: [], customers,
      settings: { ...settings, defaultWaiterTableId: "2" },
    };
    const html = renderToStaticMarkup(createElement(PosTerminal, props));
    expect(html).toMatch(/<input(?=[^>]*name="tableId")(?=[^>]*value="2")/);
    expect(html).toMatch(/<input(?=[^>]*name="vatBps")(?=[^>]*value="750")/);
    const fallback = renderToStaticMarkup(createElement(PosTerminal, { ...props, tables: [tables[0]] }));
    expect(fallback).toMatch(/<input(?=[^>]*name="tableId")(?=[^>]*value="1")/);
  });

  it("prevents orders when no active table is configured", () => {
    const html = renderToStaticMarkup(createElement(PosTerminal, {
      portal: "waiter", tables: [], menuItems, busyTableIds: [], settings, customers,
    }));
    expect(html).toContain("No tables configured");
    expect(html).not.toContain("pos-order-form");
  });

  it("keeps the shared admin terminal on the menu", () => {
    const html = renderToStaticMarkup(createElement(PosTerminal, {
      portal: "admin", tables, menuItems, busyTableIds: [], customers,
      settings: { ...settings, defaultWaiterTableId: "2" },
    }));
    expect(html).toMatch(/<input(?=[^>]*name="tableId")(?=[^>]*value="1")/);
    expect(html).toContain("Add Pasta");
    expect(html).toContain("pos-order-form");
    expect(html).not.toContain("Choose a table");
  });

  it("keeps orders selected on a ticket detail route", () => {
    const html = renderToStaticMarkup(createElement(WaiterNav));
    expect(html).toContain("New order");
    expect(html).toMatch(/<a(?=[^>]*aria-current="page")(?=[^>]*href="\/waiter\/orders")/);
  });

  it("links the matching ticket and previews its items", () => {
    const html = renderToStaticMarkup(createElement(WaiterOrders, {
      orders: [order, { ...order, id: "456", status: "paid" }], showAll: true, status: "pending",
    }));
    expect(html).toContain("2 × Pasta");
    expect(html).toContain("$21.00");
    expect(html).toContain("/waiter/orders/123");
    expect(html).not.toContain("/waiter/orders/456");
  });
});
