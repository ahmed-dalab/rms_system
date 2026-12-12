import type { UserRole } from "@/types/roles";

export function orderStaffRoleLabel(role: UserRole): string {
  return role === "admin" ? "Admin" : "Waiter";
}

/** Avoid "Table Table 1" when labels already include the word Table. */
export function formatOrderTableTitle(tableLabel: string): string {
  const trimmed = tableLabel.trim();
  if (/^table\b/i.test(trimmed)) {
    return trimmed;
  }
  return `Table ${trimmed}`;
}