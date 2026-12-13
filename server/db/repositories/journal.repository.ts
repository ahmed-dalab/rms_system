import mongoose from "mongoose";

import {
  JournalEntryModel,
  type JournalEntryDocument,
} from "@/server/db/models/journal-entry.model";
import { OrderModel } from "@/server/db/models/order.model";
import { withDb } from "@/server/db/with-db";
import type {
  AccountBalanceRow,
  AccountLedgerActivity,
  JournalEntryRecord,
  JournalLineRecord,
} from "@/types/accounting";

function toJournalEntryRecord(doc: JournalEntryDocument): JournalEntryRecord {
  return {
    id: doc._id.toString(),
    entryDate: new Date(doc.entryDate).toISOString(),
    description: doc.description,
    sourceType: doc.sourceType as JournalEntryRecord["sourceType"],
    sourceId: doc.sourceId ? String(doc.sourceId) : null,
    idempotencyKey: doc.idempotencyKey,
    lines: doc.lines.map((line) => ({
      accountCode: line.accountCode,
      accountName: line.accountName,
      debit: line.debit,
      credit: line.credit,
    })),
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

export async function deleteJournalEntryByIdempotencyKey(
  idempotencyKey: string,
): Promise<boolean> {
  return withDb(async () => {
    const result = await JournalEntryModel.deleteOne({ idempotencyKey });
    return result.deletedCount > 0;
  });
}

export async function insertJournalEntry(input: {
  entryDate: Date;
  description: string;
  sourceType: "order" | "adjustment" | "expense" | "inventory";
  sourceId?: string | null;
  idempotencyKey: string;
  lines: JournalLineRecord[];
}): Promise<JournalEntryRecord | null> {
  return withDb(async () => {
    try {
      const doc = await JournalEntryModel.create({
        entryDate: input.entryDate,
        description: input.description,
        sourceType: input.sourceType,
        sourceId: input.sourceId
          ? new mongoose.Types.ObjectId(input.sourceId)
          : null,
        idempotencyKey: input.idempotencyKey,
        lines: input.lines,
      });
      return toJournalEntryRecord(doc);
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === 11000
      ) {
        return null;
      }
      throw error;
    }
  });
}

export async function listJournalActivityForAccount(
  accountCode: string,
  asOf: Date,
  limit = 80,
): Promise<AccountLedgerActivity[]> {
  return withDb(async () => {
    const docs = await JournalEntryModel.find({
      entryDate: { $lte: asOf },
      lines: { $elemMatch: { accountCode } },
    })
      .sort({ entryDate: -1, _id: -1 })
      .limit(limit)
      .lean<JournalEntryDocument[]>();

    const activities: AccountLedgerActivity[] = [];
    for (const doc of docs) {
      const line = doc.lines.find((l) => l.accountCode === accountCode);
      if (!line) {
        continue;
      }
      activities.push({
        entryId: doc._id.toString(),
        entryDate: new Date(doc.entryDate).toISOString(),
        description: doc.description,
        sourceType: doc.sourceType as JournalEntryRecord["sourceType"],
        sourceId: doc.sourceId ? String(doc.sourceId) : null,
        debit: line.debit,
        credit: line.credit,
      });
    }
    return activities;
  });
}

export async function aggregateAccountBalancesAsOf(
  asOf: Date,
): Promise<AccountBalanceRow[]> {
  return withDb(async () => {
    const rows = await JournalEntryModel.aggregate<{
      _id: string;
      debit: number;
      credit: number;
    }>([
      { $match: { entryDate: { $lte: asOf } } },
      { $unwind: "$lines" },
      {
        $group: {
          _id: "$lines.accountCode",
          debit: { $sum: "$lines.debit" },
          credit: { $sum: "$lines.credit" },
        },
      },
    ]);

    return rows.map((row) => ({
      accountCode: row._id,
      debit: Math.round(row.debit * 100) / 100,
      credit: Math.round(row.credit * 100) / 100,
    }));
  });
}

const BACKFILL_BATCH = 100;

/** Idempotently create sale journals for paid orders missing entries. */
export async function backfillPaidOrderJournals(
  createSaleEntry: (orderId: string) => Promise<void>,
): Promise<number> {
  return withDb(async () => {
    const paidOrders = await OrderModel.find({ status: "paid" })
      .select("_id")
      .sort({ updatedAt: -1 })
      .limit(BACKFILL_BATCH)
      .lean<{ _id: mongoose.Types.ObjectId }[]>();

    if (paidOrders.length === 0) {
      return 0;
    }

    const orderIds = paidOrders.map((o) => o._id);
    const existing = await JournalEntryModel.find({
      sourceType: "order",
      sourceId: { $in: orderIds },
      idempotencyKey: {
        $in: orderIds.map((id) => `order:${id.toString()}:paid`),
      },
    })
      .select("sourceId")
      .lean<{ sourceId: mongoose.Types.ObjectId }[]>();

    const existingSet = new Set(existing.map((e) => e.sourceId.toString()));
    let created = 0;

    for (const order of paidOrders) {
      const id = order._id.toString();
      if (existingSet.has(id)) {
        continue;
      }
      await createSaleEntry(id);
      created += 1;
    }

    return created;
  });
}