"use client";

import { Minus, Package, PackageMinus, PackagePlus, Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { ManagerRhfForm } from "@/components/admin/manager-rhf-form";
import { ManagerList } from "@/components/admin/manager-list";
import {
  AppSelectField,
  HiddenField,
  TextField,
} from "@/components/forms/rhf-fields";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format/currency";
import {
  createInventoryItemAction,
  recordInventoryPurchaseAction,
  recordInventoryRemovalAction,
} from "@/server/actions/inventory.actions";
import {
  INVENTORY_UNITS,
  type InventoryItemRecord,
  type InventoryMovementRecord,
} from "@/types/inventory";
import {
  inventoryItemFormSchema,
  recordInventoryPurchaseSchema,
  recordInventoryRemovalSchema,
} from "@/validations/inventory.schema";
import type { z } from "zod";

type InventoryItemFormValues = z.infer<typeof inventoryItemFormSchema>;
type PurchaseFormValues = z.infer<typeof recordInventoryPurchaseSchema>;
type RemovalFormValues = z.infer<typeof recordInventoryRemovalSchema>;

type InventoryManagerProps = {
  items: InventoryItemRecord[];
  movements: InventoryMovementRecord[];
};

const activityDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const unitLabels: Record<(typeof INVENTORY_UNITS)[number], string> = {
  pcs: "pieces",
  kg: "kilograms",
  L: "liters",
  case: "cases",
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function InventoryManager({ items, movements }: InventoryManagerProps) {
  const [itemOpen, setItemOpen] = useState(false);
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const itemId = items.some((item) => item.id === selectedId)
    ? selectedId
    : items[0]?.id ?? "";
  const removeItem =
    items.find((item) => item.id === (removeOpen ? selectedId || itemId : "")) ??
    items.find((item) => item.id === itemId);

  const stockValue = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.quantityOnHand * item.averageUnitCost,
        0,
      ),
    [items],
  );

  const stockAvailable = items.some((item) => item.quantityOnHand > 0);

  const itemOptions = items.map((item) => ({
    value: item.id,
    label: `${item.name} (${item.quantityOnHand} ${item.unit} on hand)`,
  }));

  const unitOptions = INVENTORY_UNITS.map((unit) => ({
    value: unit,
    label: unitLabels[unit],
  }));

  function openRemove(id: string) {
    setSelectedId(id);
    setRemoveOpen(true);
  }

  return (
    <div className="space-y-6">
      <section className="surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div>
            <h2 className="surface-title">Stock on hand</h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              {items.length} item{items.length === 1 ? "" : "s"} · {formatMoney(stockValue)} total value
            </p>
          </div>
          <Button type="button" onClick={() => setItemOpen(true)}>
            <Plus /> Add item
          </Button>
        </div>
        {items.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            Add ingredients and supplies you want to track before recording purchases.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-sm tabular-nums">
              <thead className="border-b border-border bg-muted/40 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-2.5 sm:px-5">Item</th>
                  <th className="px-4 py-2.5 text-right">On hand</th>
                  <th className="hidden px-4 py-2.5 text-right sm:table-cell">Avg cost</th>
                  <th className="px-4 py-2.5 text-right">Value</th>
                  <th className="px-4 py-2.5 text-right sm:px-5"> </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium sm:px-5">{item.name}</td>
                    <td className="px-4 py-3 text-right">
                      {item.quantityOnHand} {item.unit}
                    </td>
                    <td className="hidden px-4 py-3 text-right text-muted-foreground sm:table-cell">
                      {formatMoney(item.averageUnitCost)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatMoney(item.quantityOnHand * item.averageUnitCost)}
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      {item.quantityOnHand > 0 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-10 text-muted-foreground"
                          onClick={() => openRemove(item.id)}
                        >
                          <Minus />
                          Remove
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ManagerList
        records={movements}
        columns={[
          { label: "Date" },
          { label: "Type" },
          { label: "Item" },
          { label: "Qty" },
          { label: "Total", align: "right" },
        ]}
        summary={`${movements.length} movement${movements.length === 1 ? "" : "s"}`}
        searchLabel="Search stock activity"
        searchText={({ itemName, entryDate, description, quantity, amount, type }) =>
          `${type} ${itemName} ${entryDate} ${description} ${quantity} ${amount}`
        }
        actions={
          itemId ? (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={!stockAvailable}
                onClick={() => openRemove(itemId)}
              >
                <PackageMinus /> Remove stock
              </Button>
              <Button type="button" onClick={() => setPurchaseOpen(true)}>
                <PackagePlus /> Receive stock
              </Button>
            </>
          ) : null
        }
        empty={{
          icon: Package,
          title: "No stock activity",
          description: items.length
            ? "Receive or remove stock to update quantity and the general ledger."
            : "Add an inventory item first, then record your first movement.",
        }}
      >
        {(movement) => (
          <DataTableRow>
            <DataTableCell className="text-muted-foreground">
              <time dateTime={movement.entryDate}>
                {activityDate.format(new Date(movement.entryDate))}
              </time>
            </DataTableCell>
            <DataTableCell>
              <Badge
                variant={movement.type === "purchase" ? "secondary" : "outline"}
                className="capitalize"
              >
                {movement.type === "purchase" ? "Received" : "Removed"}
              </Badge>
            </DataTableCell>
            <DataTableCell className="font-medium">{movement.itemName}</DataTableCell>
            <DataTableCell className="text-muted-foreground">
              {movement.type === "removal" ? "−" : "+"}
              {movement.quantity} {movement.unit}
              {movement.unitCost > 0 ? ` @ ${formatMoney(movement.unitCost)}` : ""}
            </DataTableCell>
            <DataTableCell align="right" className="font-semibold">
              {formatMoney(movement.amount)}
            </DataTableCell>
          </DataTableRow>
        )}
      </ManagerList>

      {itemOpen ? (
        <ManagerRhfForm<InventoryItemFormValues>
          title="Add inventory item"
          description="Track quantity and average cost for this ingredient or supply."
          action={createInventoryItemAction}
          schema={inventoryItemFormSchema}
          defaultValues={{ name: "", unit: "kg" }}
          onClose={() => setItemOpen(false)}
          submitLabel="Save item"
        >
          <TextField<InventoryItemFormValues>
            name="name"
            label="Name"
            placeholder="e.g. Chicken breast"
            autoFocus
          />
          <AppSelectField<InventoryItemFormValues>
            name="unit"
            label="Unit"
            options={unitOptions}
            inputId="inventory-unit"
          />
        </ManagerRhfForm>
      ) : null}

      {purchaseOpen && itemId ? (
        <ManagerRhfForm<PurchaseFormValues>
          title="Receive stock"
          description="Posts to inventory (asset) and reduces cash."
          action={recordInventoryPurchaseAction}
          schema={recordInventoryPurchaseSchema}
          defaultValues={{
            inventoryItemId: itemId,
            quantity: 1,
            unitCost: 0,
            entryDate: todayIso(),
            description: "",
          }}
          onClose={() => setPurchaseOpen(false)}
          submitLabel="Record purchase"
        >
          <AppSelectField<PurchaseFormValues>
            name="inventoryItemId"
            label="Item"
            options={itemOptions}
            inputId="purchase-item"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField<PurchaseFormValues> name="quantity" label="Quantity" type="number" />
            <TextField<PurchaseFormValues>
              name="unitCost"
              label="Unit cost"
              type="number"
              description="Purchase price per unit."
            />
          </div>
          <TextField<PurchaseFormValues> name="entryDate" label="Date" type="date" />
          <TextField<PurchaseFormValues>
            name="description"
            label="Description"
            placeholder="e.g. Fresh produce delivery"
          />
        </ManagerRhfForm>
      ) : null}

      {removeOpen && removeItem && removeItem.quantityOnHand > 0 ? (
        <ManagerRhfForm<RemovalFormValues>
          title={`Remove stock from ${removeItem.name}?`}
          description={`Uses average cost (${formatMoney(removeItem.averageUnitCost)} per ${removeItem.unit}). Inventory usage is expensed and inventory on the balance sheet is reduced.`}
          action={recordInventoryRemovalAction}
          schema={recordInventoryRemovalSchema}
          defaultValues={{
            inventoryItemId: removeItem.id,
            quantity: 1,
            entryDate: todayIso(),
            description: "",
          }}
          onClose={() => setRemoveOpen(false)}
          submitLabel="Remove stock"
        >
          <HiddenField<RemovalFormValues> name="inventoryItemId" />
          <TextField<RemovalFormValues>
            name="quantity"
            label="Quantity to remove"
            type="number"
            description={`Up to ${removeItem.quantityOnHand} ${removeItem.unit} on hand.`}
          />
          <TextField<RemovalFormValues> name="entryDate" label="Date" type="date" />
          <TextField<RemovalFormValues>
            name="description"
            label="Reason"
            placeholder="e.g. Kitchen usage, spoilage, stock count"
          />
        </ManagerRhfForm>
      ) : null}
    </div>
  );
}