import { beforeEach, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";

import { requireRole } from "@/server/auth/guards";
import { getSettings } from "@/server/db/repositories/settings.repository";
import { saveSettingsAction } from "./settings.actions";

const db = vi.hoisted(() => ({ read: vi.fn(), update: vi.fn(), table: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/server/auth/guards", () => ({ requireRole: vi.fn() }));
vi.mock("@/server/db/repositories/table.repository", () => ({ findTableById: db.table }));
vi.mock("@/server/db/with-db", () => ({
  withDb: (operation: () => Promise<unknown>) => operation(),
}));
vi.mock("@/server/db/models/settings.model", () => ({
  SettingsModel: { findById: () => ({ lean: db.read }), updateOne: db.update },
}));
vi.mock("@/server/audit/record-audit", () => ({ recordAudit: vi.fn() }));

const tableId = "123456789012345678901234";
function submit(percent: string, id = "", currencyCode = "USD") {
  const form = new FormData();
  form.set("vatPercent", percent);
  form.set("defaultWaiterTableId", id);
  form.set("currencyCode", currencyCode);
  form.set("receiptRestaurantName", "Demo Bistro");
  form.set("receiptAddressLine1", "");
  form.set("receiptAddressLine2", "");
  form.set("receiptPhone", "");
  form.set("receiptWebsite", "");
  form.set("receiptFooterMessage", "Thank you");
  return saveSettingsAction({ ok: false, message: "" }, form);
}

beforeEach(() => vi.clearAllMocks());

it("uses 5% before setup and respects a saved zero", async () => {
  db.read.mockResolvedValueOnce(null).mockResolvedValueOnce({ vatBps: 0 });
  expect(await getSettings()).toEqual({
    vatBps: 500,
    currencyCode: "USD",
    defaultWaiterTableId: null,
    receipt: {
      restaurantName: "",
      addressLine1: "",
      addressLine2: "",
      phone: "",
      website: "",
      footerMessage: "Thank you",
    },
  });
  expect((await getSettings()).vatBps).toBe(0);
});

it("requires an admin before writing settings", async () => {
  vi.mocked(requireRole).mockRejectedValueOnce(new Error("redirect"));
  await expect(submit("8")).rejects.toThrow("redirect");
  expect(requireRole).toHaveBeenCalledWith("admin");
  expect(db.update).not.toHaveBeenCalled();
});

it("saves fractional VAT and an active label and refreshes both terminals", async () => {
  db.table.mockResolvedValueOnce({ isActive: true });
  expect((await submit("7.25", tableId)).ok).toBe(true);
  expect(db.update).toHaveBeenCalledWith(
    { _id: "restaurant" },
    {
      $set: {
        vatBps: 725,
        currencyCode: "USD",
        defaultWaiterTableId: tableId,
        receiptRestaurantName: "Demo Bistro",
        receiptAddressLine1: "",
        receiptAddressLine2: "",
        receiptPhone: "",
        receiptWebsite: "",
        receiptFooterMessage: "Thank you",
      },
    },
    expect.objectContaining({ upsert: true }),
  );
  expect(revalidatePath).toHaveBeenCalledWith("/waiter/pos");
  expect(revalidatePath).toHaveBeenCalledWith("/admin/pos");
});

it("rejects invalid percentages and unavailable tables", async () => {
  for (const value of ["", "-1", "5.001", "100.01", "NaN"]) {
    expect((await submit(value)).field).toBe("vatPercent");
  }
  db.table.mockResolvedValueOnce({ isActive: false });
  expect((await submit("0", tableId)).field).toBe("defaultWaiterTableId");
  expect(db.update).not.toHaveBeenCalled();
});
