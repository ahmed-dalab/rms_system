import type { LucideIcon } from "lucide-react";
import {
  Armchair,
  ChartColumn,
  ClipboardList,
  ScrollText,
  UserRound,
  Layers,
  LayoutDashboard,
  Monitor,
  Package,
  ReceiptText,
  Scale,
  Settings,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";

export const ADMIN_NAV_SECTIONS = ["Overview", "Workspace"] as const;

export type AdminNavChild = {
  href: string;
  label: string;
  icon?: LucideIcon;
};

export type AdminNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  section: (typeof ADMIN_NAV_SECTIONS)[number];
  disabled?: boolean;
  children?: AdminNavChild[];
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    section: "Overview",
  },
  {
    href: "/admin/pos",
    label: "Operations",
    icon: Monitor,
    section: "Workspace",
    children: [
      { href: "/admin/pos", label: "Point of sale", icon: Monitor },
      { href: "/admin/orders", label: "Orders", icon: ClipboardList },
      { href: "/admin/tables", label: "Tables", icon: Armchair },
      { href: "/admin/customers", label: "Customers", icon: UserRound },
    ],
  },
  {
    href: "/admin/menu",
    label: "Catalog & team",
    icon: UtensilsCrossed,
    section: "Workspace",
    children: [
      { href: "/admin/menu", label: "Menu items", icon: UtensilsCrossed },
      { href: "/admin/categories", label: "Categories", icon: Layers },
      { href: "/admin/staff", label: "Staff", icon: Users },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
  {
    href: "/admin/expenses",
    label: "Finance",
    icon: Wallet,
    section: "Workspace",
    children: [
      { href: "/admin/expenses", label: "Expenses", icon: ReceiptText },
      { href: "/admin/inventory", label: "Inventory", icon: Package },
      { href: "/admin/reports", label: "Sales overview", icon: ChartColumn },
      {
        href: "/admin/reports/balance-sheet",
        label: "Balance sheet",
        icon: Scale,
      },
      { href: "/admin/reports/audit", label: "Audit log", icon: ScrollText },
    ],
  },
];

/** Top-level group (or lone link) used for breadcrumbs and sidebar active state. */
export function getAdminNavItem(pathname: string): AdminNavItem | undefined {
  for (const item of ADMIN_NAV_ITEMS) {
    if (item.children?.length) {
      const inGroup = item.children.some(
        (child) =>
          pathname === child.href || pathname.startsWith(`${child.href}/`),
      );
      if (inGroup) {
        return item;
      }
      continue;
    }
    if (
      pathname === item.href ||
      (item.href !== "/admin" && pathname.startsWith(`${item.href}/`))
    ) {
      return item;
    }
  }
  return pathname === "/admin"
    ? ADMIN_NAV_ITEMS.find((item) => item.href === "/admin")
    : undefined;
}

/** Leaf link label for the current path (child route or standalone item). */
export function getAdminNavLeaf(
  pathname: string,
): Pick<AdminNavChild, "href" | "label"> | undefined {
  for (const item of ADMIN_NAV_ITEMS) {
    if (item.children?.length) {
      const child = item.children.find(
        (entry) =>
          pathname === entry.href || pathname.startsWith(`${entry.href}/`),
      );
      if (child) {
        return child;
      }
      continue;
    }
    if (
      pathname === item.href ||
      (item.href !== "/admin" && pathname.startsWith(`${item.href}/`))
    ) {
      return { href: item.href, label: item.label };
    }
  }
  return pathname === "/admin" ? { href: "/admin", label: "Dashboard" } : undefined;
}