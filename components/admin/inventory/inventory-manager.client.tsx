"use client";

import { Minus, Package, PackageMinus, PackagePlus, Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { ManagerForm } from "@/components/admin/manager-form";
import { ManagerList } from "@/components/admin/manager-list";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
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

      {itemOpen && (
        <ManagerForm
          title="Add inventory item"
          description="Track quantity and average cost for this ingredient or supply."
          action={createInventoryItemAction}
          onClose={() => setItemOpen(false)}
          submitLabel="Save item"
        >
          <FormField label="Name" htmlFor="inventory-name" required>
            <Input id="inventory-name" name="name" required placeholder="e.g. Chicken breast" />
          </FormField>
          <FormField label="Unit" htmlFor="inventory-unit" required>
            <select
              id="inventory-unit"
              name="unit"
              required
              defaultValue="kg"
              className="h-11 w-full rounded-md border border-input bg-card px-3 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {INVENTORY_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unitLabels[unit]}
                </option>
              ))}
            </select>
          </FormField>
        </ManagerForm>
      )}

      {purchaseOpen && itemId && (
        <ManagerForm
          title="Receive stock"
          description="Posts to inventory (asset) and reduces cash."
          action={recordInventoryPurchaseAction}
          onClose={() => setPurchaseOpen(false)}
          submitLabel="Record purchase"
        >
          <FormField label="Item" htmlFor="purchase-item" required>
            <select
              id="purchase-item"
              name="inventoryItemId"
              required
              className="h-11 w-full rounded-md border border-input bg-card px-3 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              value={itemId}
              onChange={(event) => setSelectedId(event.target.value)}
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.quantityOnHand} {item.unit} on hand)
                </option>
              ))}
            </select>
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Quantity"
              htmlFor="purchase-qty"
              required
              invalidMessage="Enter a quantity greater than zero."
            >
              <Input
                id="purchase-qty"
                name="quantity"
                type="number"
                min={0.001}
                step="any"
                required
              />
            </FormField>
            <FormField
              label="Unit cost"
              htmlFor="purchase-unit-cost"
              required
              hint="Purchase price per unit."
            >
              <Input
                id="purchase-unit-cost"
                name="unitCost"
                type="number"
                min={0}
                step="0.01"
                required
              />
            </FormField>
          </div>
          <FormField label="Date" htmlFor="purchase-date" required invalidMessage="Choose a valid date.">
            <Input id="purchase-date" name="entryDate" type="date" required defaultValue={todayIso()} />
          </FormField>
          <FormField
            label="Description"
            htmlFor="purchase-description"
            required
            invalidMessage="Describe the purchase in at least two characters."
          >
            <Input
              id="purchase-description"
              name="description"
              required
              placeholder="e.g. Fresh produce delivery"
            />
          </FormField>
        </ManagerForm>
      )}

      {removeOpen && removeItem && removeItem.quantityOnHand > 0 && (
        <ManagerForm
          title={`Remove stock from ${removeItem.name}?`}
          description={`Uses average cost (${formatMoney(removeItem.averageUnitCost)} per ${removeItem.unit}). Inventory usage is expensed and inventory on the balance sheet is reduced.`}
          action={recordInventoryRemovalAction}
          onClose={() => setRemoveOpen(false)}
          submitLabel="Remove stock"
        >
          <input type="hidden" name="inventoryItemId" value={removeItem.id} />
          <FormField
            label="Quantity to remove"
            htmlFor="remove-qty"
            required
            hint={`Up to ${removeItem.quantityOnHand} ${removeItem.unit} on hand.`}
            invalidMessage="Enter a quantity greater than zero."
          >
            <Input
              id="remove-qty"
              name="quantity"
              type="number"
              min={0.001}
              max={removeItem.quantityOnHand}
              step="any"
              required
            />
          </FormField>
          <FormField label="Date" htmlFor="remove-date" required invalidMessage="Choose a valid date.">
            <Input id="remove-date" name="entryDate" type="date" required defaultValue={todayIso()} />
          </FormField>
          <FormField
            label="Reason"
            htmlFor="remove-description"
            required
            invalidMessage="Describe the removal in at least two characters."
          >
            <Input
              id="remove-description"
              name="description"
              required
              placeholder="e.g. Kitchen usage, spoilage, stock count"
            />
          </FormField>
        </ManagerForm>
      )}
    </div>
  );
}