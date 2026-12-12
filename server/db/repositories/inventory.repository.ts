import mongoose from "mongoose";

import {
  buildCashInventoryPurchaseJournalLines,
  buildInventoryRemovalJournalLines,
} from "@/lib/accounting/inventory-lines";
import {
  InventoryItemModel,
  type InventoryItemDocument,
} from "@/server/db/models/inventory-item.model";
import {
  InventoryMovementModel,
  type InventoryMovementDocument,
} from "@/server/db/models/inventory-movement.model";
import { insertJournalEntry } from "@/server/db/repositories/journal.repository";
import { withDb } from "@/server/db/with-db";
import type {
  InventoryItemRecord,
  InventoryMovementRecord,
  InventoryMovementType,
} from "@/types/inventory";

const MOVEMENT_LIST_LIMIT = 100;

function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function toItemRecord(doc: InventoryItemDocument): InventoryItemRecord {
  return {
    id: doc._id.toString(),
    name: doc.name,
    unit: doc.unit as InventoryItemRecord["unit"],
    quantityOnHand: doc.quantityOnHand,
    averageUnitCost: doc.averageUnitCost,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

type PopulatedMovement = InventoryMovementDocument & {
  inventoryItemId: { _id: mongoose.Types.ObjectId; name: string; unit: string } | null;
};

function toMovementRecord(doc: PopulatedMovement): InventoryMovementRecord | null {
  const item =
    doc.inventoryItemId && typeof doc.inventoryItemId === "object"
      ? doc.inventoryItemId
      : null;
  if (!item) {
    return null;
  }

  return {
    id: doc._id.toString(),
    type: doc.type as InventoryMovementType,
    inventoryItemId: item._id.toString(),
    itemName: item.name,
    unit: item.unit as InventoryMovementRecord["unit"],
    quantity: doc.quantity,
    unitCost: doc.unitCost,
    amount: doc.amount,
    entryDate: new Date(doc.entryDate).toISOString().slice(0, 10),
    description: doc.description,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

export async function listInventoryItems(): Promise<InventoryItemRecord[]> {
  return withDb(async () => {
    const docs = await InventoryItemModel.find()
      .sort({ name: 1 })
      .lean<InventoryItemDocument[]>();
    return docs.map(toItemRecord);
  });
}

export async function listInventoryMovements(
  limit = MOVEMENT_LIST_LIMIT,
): Promise<InventoryMovementRecord[]> {
  return withDb(async () => {
    const docs = await InventoryMovementModel.find()
      .populate({ path: "inventoryItemId", select: "name unit" })
      .sort({ entryDate: -1, createdAt: -1 })
      .limit(limit)
      .lean<PopulatedMovement[]>();

    return docs
      .map((doc) => toMovementRecord(doc as PopulatedMovement))
      .filter((row): row is InventoryMovementRecord => row !== null);
  });
}

/** @deprecated Use listInventoryMovements */
export async function listInventoryPurchases(limit?: number) {
  const rows = await listInventoryMovements(limit);
  return rows.filter((row) => row.type === "purchase");
}

export async function createInventoryItem(input: {
  name: string;
  unit: InventoryItemRecord["unit"];
}): Promise<InventoryItemRecord> {
  return withDb(async () => {
    const doc = await InventoryItemModel.create({
      name: input.name,
      unit: input.unit,
      quantityOnHand: 0,
      averageUnitCost: 0,
    });
    return toItemRecord(doc);
  });
}

export async function recordInventoryPurchase(input: {
  inventoryItemId: string;
  quantity: number;
  unitCost: number;
  entryDate: Date;
  description: string;
}): Promise<InventoryMovementRecord> {
  return withDb(async () => {
    const item = await InventoryItemModel.findById(input.inventoryItemId);
    if (!item) {
      throw new Error("Inventory item not found");
    }

    const quantity = Math.round(input.quantity * 1000) / 1000;
    const unitCost = roundMoney(input.unitCost);
    const amount = roundMoney(quantity * unitCost);
    if (amount <= 0) {
      throw new Error("Purchase total must be greater than zero");
    }

    const movement = await InventoryMovementModel.create({
      inventoryItemId: item._id,
      type: "purchase",
      quantity,
      unitCost,
      amount,
      entryDate: input.entryDate,
      description: input.description,
    });

    const lines = buildCashInventoryPurchaseJournalLines(amount);
    const entry = await insertJournalEntry({
      entryDate: input.entryDate,
      description: `Inventory purchase · ${item.name}`,
      sourceType: "inventory",
      sourceId: movement._id.toString(),
      idempotencyKey: `inventory:purchase:${movement._id.toString()}`,
      lines,
    });

    if (!entry) {
      throw new Error("Failed to record inventory purchase");
    }

    const priorQty = item.quantityOnHand;
    const nextQty = roundMoney(priorQty + quantity);
    const nextAvg =
      nextQty === 0
        ? 0
        : priorQty === 0
          ? unitCost
          : roundMoney((priorQty * item.averageUnitCost + quantity * unitCost) / nextQty);

    item.quantityOnHand = nextQty;
    item.averageUnitCost = nextAvg;
    await item.save();

    return {
      id: movement._id.toString(),
      type: "purchase",
      inventoryItemId: item._id.toString(),
      itemName: item.name,
      unit: item.unit as InventoryMovementRecord["unit"],
      quantity,
      unitCost,
      amount,
      entryDate: input.entryDate.toISOString().slice(0, 10),
      description: input.description,
      createdAt: new Date(movement.createdAt).toISOString(),
    };
  });
}

export async function recordInventoryRemoval(input: {
  inventoryItemId: string;
  quantity: number;
  entryDate: Date;
  description: string;
}): Promise<InventoryMovementRecord> {
  return withDb(async () => {
    const item = await InventoryItemModel.findById(input.inventoryItemId);
    if (!item) {
      throw new Error("Inventory item not found");
    }

    const quantity = Math.round(input.quantity * 1000) / 1000;
    if (quantity > item.quantityOnHand + 0.0005) {
      throw new Error("Not enough stock on hand");
    }

    const unitCost = roundMoney(item.averageUnitCost);
    const amount = roundMoney(quantity * unitCost);

    const movement = await InventoryMovementModel.create({
      inventoryItemId: item._id,
      type: "removal",
      quantity,
      unitCost,
      amount,
      entryDate: input.entryDate,
      description: input.description,
    });

    if (amount > 0) {
      const lines = buildInventoryRemovalJournalLines(amount);
      const entry = await insertJournalEntry({
        entryDate: input.entryDate,
        description: `Inventory removal · ${item.name}`,
        sourceType: "inventory",
        sourceId: movement._id.toString(),
        idempotencyKey: `inventory:removal:${movement._id.toString()}`,
        lines,
      });

      if (!entry) {
        throw new Error("Failed to record inventory removal");
      }
    }

    const nextQty = Math.max(0, roundMoney(item.quantityOnHand - quantity));
    item.quantityOnHand = nextQty;
    if (nextQty === 0) {
      item.averageUnitCost = 0;
    }
    await item.save();

    return {
      id: movement._id.toString(),
      type: "removal",
      inventoryItemId: item._id.toString(),
      itemName: item.name,
      unit: item.unit as InventoryMovementRecord["unit"],
      quantity,
      unitCost,
      amount,
      entryDate: input.entryDate.toISOString().slice(0, 10),
      description: input.description,
      createdAt: new Date(movement.createdAt).toISOString(),
    };
  });
}