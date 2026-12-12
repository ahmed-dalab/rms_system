import { afterEach, expect, it, vi } from "vitest";
import { getReportSummary } from "./report.repository";

vi.mock("@/server/db/with-db", () => ({
  withDb: (operation: () => Promise<unknown>) => operation(),
}));

vi.mock("@/server/db/models/order.model", () => ({
  OrderModel: {
    find: () => ({ lean: async () => [] }),
    aggregate: async () => [],
    countDocuments: async () => 0,
  },
}));

afterEach(() => vi.useRealTimers());

it.each([
  ["today", 1, "2026-01-03"],
  ["7d", 7, "2025-12-28"],
  ["30d", 30, "2025-12-05"],
] as const)("fills exactly the %s local calendar window", async (range, days, start) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 0, 3, 0, 15));
  const summary = await getReportSummary(range);
  expect(summary.dailyRevenue).toHaveLength(days);
  expect(summary.dailyRevenue[0].date).toBe(start);
  expect(summary.dailyRevenue.at(-1)?.date).toBe("2026-01-03");
});
