import dynamic from "next/dynamic";

import { PosSkeleton } from "@/components/pos/pos-skeleton";
import { enrichMenuItemRecords } from "@/lib/menu-item-images";
import { requireRole } from "@/server/auth/guards";
import { listAvailableMenuItems } from "@/server/db/repositories/menu-item.repository";
import { listOrders } from "@/server/db/repositories/order.repository";
import { listActiveTables } from "@/server/db/repositories/table.repository";
import type { UserRole } from "@/types/roles";

const PosTerminal = dynamic(
  () =>
    import("@/components/waiter/pos/pos-terminal.client").then(
      (mod) => mod.PosTerminal,
    ),
  { loading: () => <PosSkeleton /> },
);

type PosPageContentProps = {
  portal: Extract<UserRole, "admin" | "waiter">;
};

export async function PosPageContent({ portal }: PosPageContentProps) {
  await requireRole(portal);

  const [tables, rawMenuItems, activeOrders] = await Promise.all([
    listActiveTables(),
    listAvailableMenuItems(),
    listOrders({ activeOnly: true }),
  ]);
  const menuItems = await enrichMenuItemRecords(rawMenuItems);

  const busyTableIds = Array.from(
    new Set(activeOrders.map((order) => order.tableId)),
  );

  const orderDetailBasePath =
    portal === "admin" ? "/admin/orders" : "/waiter/orders";

  return (
    <PosTerminal
      tables={tables}
      menuItems={menuItems}
      busyTableIds={busyTableIds}
      orderDetailBasePath={orderDetailBasePath}
    />
  );
}