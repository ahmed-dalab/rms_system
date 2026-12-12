export const INVENTORY_UNITS = ["pcs", "kg", "L", "case"] as const;
export type InventoryUnit = (typeof INVENTORY_UNITS)[number];

export type InventoryItemRecord = {
  id: string;
  name: string;
  unit: InventoryUnit;
  quantityOnHand: number;
  averageUnitCost: number;
  createdAt: string;
  updatedAt: string;
};

export type InventoryMovementType = "purchase" | "removal";

export type InventoryMovementRecord = {
  id: string;
  type: InventoryMovementType;
  inventoryItemId: string;
  itemName: string;
  unit: InventoryUnit;
  quantity: number;
  unitCost: number;
  amount: number;
  entryDate: string;
  description: string;
  createdAt: string;
};

/** @deprecated Use InventoryMovementRecord */
export type InventoryPurchaseRecord = InventoryMovementRecord;