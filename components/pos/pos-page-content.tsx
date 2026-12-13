import { PosTerminal } from "@/components/waiter/pos/pos-terminal.client";
import { enrichMenuItemRecords } from "@/lib/menu-item-images";
import { requireRole } from "@/server/auth/guards";
import { listAvailableMenuItems } from "@/server/db/repositories/menu-item.repository";
import { listOrders } from "@/server/db/repositories/order.repository";
import { getSettings } from "@/server/db/repositories/settings.repository";
import { listCustomers } from "@/server/db/repositories/customer.repository";
import { listActiveTables } from "@/server/db/repositories/table.repository";
import type { UserRole } from "@/types/roles";

type PosPageContentProps = {
  portal: Extract<UserRole, "admin" | "waiter">;
};

export async function PosPageContent({ portal }: PosPageContentProps) {
  await requireRole(portal);

  const [tables, rawMenuItems, activeOrders, settings, customers] = await Promise.all([
    listActiveTables(),
    listAvailableMenuItems(),
    listOrders({ activeOnly: true }),
    getSettings(),
    listCustomers(),
  ]);
  const customerOptions = customers.map((customer) => ({
    id: customer.id,
    name: customer.name,
  }));
  const menuItems = await enrichMenuItemRecords(rawMenuItems);

  const busyTableIds = Array.from(
    new Set(activeOrders.map((order) => order.tableId)),
  );

  return (
    <PosTerminal
      settings={settings}
      tables={tables}
      menuItems={menuItems}
      busyTableIds={busyTableIds}
      customers={customerOptions}
      portal={portal}
    />
  );
}