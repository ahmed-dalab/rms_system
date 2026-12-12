import dynamic from "next/dynamic";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/server/auth/guards";
import {
  listInventoryItems,
  listInventoryMovements,
} from "@/server/db/repositories/inventory.repository";

const InventoryManager = dynamic(
  () =>
    import("@/components/admin/inventory/inventory-manager.client").then(
      (mod) => mod.InventoryManager,
    ),
  { loading: () => <Skeleton className="h-48 w-full" /> },
);

export async function InventoryContent() {
  await requireRole("admin");
  const [items, movements] = await Promise.all([
    listInventoryItems(),
    listInventoryMovements(),
  ]);

  return (
    <AdminPageShell
      title="Inventory"
      description="Receive stock, remove usage or waste, and keep inventory aligned with your journal entries."
    >
      <InventoryManager items={items} movements={movements} />
    </AdminPageShell>
  );
}