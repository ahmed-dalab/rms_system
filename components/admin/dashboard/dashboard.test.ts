import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { StatusBreakdownChart } from "@/components/admin/dashboard/status-breakdown-chart.client";
import { RevenueChart } from "@/components/admin/reports/revenue-chart.client";
import { percentChange } from "@/lib/percent-change";

describe("dashboard readouts", () => {
  it("distinguishes a zero baseline from a drop to zero", () => {
    expect(percentChange(100, 0)).toBeNull();
    expect(percentChange(0, 100)).toBe(-100);
  });

  it("renders an empty state for zero-filled days", () => {
    const data = [{ date: "2026-01-01", orderCount: 0, revenue: 0 }];
    const html = renderToStaticMarkup(createElement(RevenueChart, { data }));
    expect(html).toContain("No revenue in this period.");
    expect(html).not.toContain("NaN");
  });

  it("uses hourly observations instead of the daily bucket for Today", () => {
    const html = renderToStaticMarkup(createElement(RevenueChart, {
      data: [{ date: "2026-01-01", orderCount: 2, revenue: 24 }],
      hourly: [
        { hour: 0, orderCount: 1, completedRevenue: 10 },
        { hour: 1, orderCount: 1, completedRevenue: 14 },
      ],
    }));
    expect(html).toContain("$24.00");
    expect(html).toContain("1:00 AM: $14.00");
  });

  it("handles a single observation without invalid SVG coordinates", () => {
    const data = [{ date: "2026-01-01", orderCount: 1, revenue: 0.01 }];
    const html = renderToStaticMarkup(createElement(RevenueChart, { data }));
    expect(html).toContain("$0.01");
    expect(html).not.toMatch(/NaN|Infinity/);
  });

  it("includes non-paid orders in the status mix", () => {
    const html = renderToStaticMarkup(createElement(StatusBreakdownChart, {
      rows: [{ status: "pending", count: 1 }, { status: "paid", count: 3 }],
    }));
    expect(html).toContain("25%");
    expect(html).toContain("75%");
  });
});
