import type { LucideIcon } from "lucide-react";
import { ClipboardList, Plus } from "lucide-react";

export type WaiterNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const WAITER_NAV_ITEMS: WaiterNavItem[] = [
  { href: "/waiter/pos", label: "New order", icon: Plus },
  { href: "/waiter/orders", label: "Orders", icon: ClipboardList },
];
