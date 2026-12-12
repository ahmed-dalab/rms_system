import { describe, expect, it } from "vitest";

import { getAdminNavItem, getAdminNavLeaf } from "@/lib/constants/admin-nav";

describe("admin navigation", () => {
  it("groups finance routes under one expandable item", () => {
    expect(getAdminNavItem("/admin/inventory")?.label).toBe("Finance");
    expect(getAdminNavLeaf("/admin/inventory")?.label).toBe("Inventory");
  });

  it("keeps dashboard as a standalone link", () => {
    expect(getAdminNavItem("/admin")?.label).toBe("Dashboard");
    expect(getAdminNavLeaf("/admin")?.label).toBe("Dashboard");
  });
});