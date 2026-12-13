import { beforeEach, expect, it, vi } from "vitest";

import { getSettings } from "@/server/db/repositories/settings.repository";
import { insertJournalEntry } from "@/server/db/repositories/journal.repository";
import { findOrderById } from "@/server/db/repositories/order.repository";
import { postOrderSaleJournal, postOrderSaleReversalJournal } from "./order-accounting.service";
import { createOrderRecord } from "./order.service";

const db = vi.hoisted(() => ({ create: vi.fn(), read: vi.fn() }));
vi.mock("@/server/db/with-db", () => ({
  withDb: (operation: () => Promise<unknown>) => operation(),
}));
vi.mock("@/server/db/models/order.model", () => ({
  OrderModel: {
    create: db.create,
    findById: () => ({ populate: () => ({ lean: db.read }) }),
  },
}));
vi.mock("@/server/db/repositories/settings.repository", () => ({ getSettings: vi.fn() }));
vi.mock("@/server/db/repositories/journal.repository", () => ({ insertJournalEntry: vi.fn() }));
vi.mock("@/server/db/repositories/table.repository", () => ({
  findTableById: async () => ({ isActive: true }),
}));
vi.mock("@/server/db/repositories/menu-item.repository", () => ({
  findMenuItemsByIds: async () => [{ id: "item", name: "Tea", price: 1.5 }],
}));

const input = { tableId: "counter", items: [{ menuItemId: "item", quantity: 4 }] };
const paid = {
  _id: "order", status: "paid", items: [], subtotal: 6, createdAt: new Date(), updatedAt: new Date(),
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getSettings).mockResolvedValue({
    vatBps: 825,
    defaultWaiterTableId: null,
    currencyCode: "USD",
    receipt: {
      restaurantName: "",
      addressLine1: "",
      addressLine2: "",
      phone: "",
      website: "",
      footerMessage: "Thank you",
    },
  });
});

it("does not submit a stale POS quote when the VAT setting changes", async () => {
  await expect(createOrderRecord(input, "staff", 500)).rejects.toMatchObject({ status: 409 });
  expect(db.create).not.toHaveBeenCalled();
});

it("saves the server rate and posts and reverses the same rounded amounts after a rate change", async () => {
  db.create.mockResolvedValue({ _id: paid._id });
  db.read.mockResolvedValue({ ...paid, vatBps: 825 });
  const order = await createOrderRecord(input, "staff");
  expect(db.create).toHaveBeenCalledWith(expect.objectContaining({ vatBps: 825, subtotal: 6 }));
  vi.mocked(getSettings).mockResolvedValue({
    vatBps: 0,
    defaultWaiterTableId: null,
    currencyCode: "USD",
    receipt: {
      restaurantName: "",
      addressLine1: "",
      addressLine2: "",
      phone: "",
      website: "",
      footerMessage: "Thank you",
    },
  });
  await postOrderSaleJournal(order.id);
  await postOrderSaleReversalJournal({ ...order, status: "cancelled" });
  const [sale, reversal] = vi.mocked(insertJournalEntry).mock.calls;
  expect(sale[0].lines).toMatchObject([
    { accountCode: "1000", debit: 6.5 },
    { accountCode: "4000", credit: 6 },
    { accountCode: "2100", credit: 0.5 },
  ]);
  expect(reversal[0].lines).toEqual(sale[0].lines.map((line) => ({
    ...line, debit: line.credit, credit: line.debit,
  })));
});

it("uses 5% for legacy orders without replacing an explicit zero rate", async () => {
  db.read.mockResolvedValueOnce(paid).mockResolvedValueOnce({ ...paid, vatBps: 0 });
  expect((await findOrderById("legacy"))?.vatBps).toBe(500);
  expect((await findOrderById("exempt"))?.vatBps).toBe(0);
});
