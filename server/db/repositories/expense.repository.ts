import { isExpenseAccountCode } from "@/lib/accounting/expense-account";
import { buildCashExpenseJournalLines } from "@/lib/accounting/expense-lines";
import { findExpenseCategoryByCode } from "@/server/db/repositories/expense-category.repository";
import {
  JournalEntryModel,
  type JournalEntryDocument,
} from "@/server/db/models/journal-entry.model";
import { insertJournalEntry } from "@/server/db/repositories/journal.repository";
import { withDb } from "@/server/db/with-db";
import type { ExpenseRecord } from "@/types/accounting";
import { randomUUID } from "node:crypto";

const EXPENSE_LIST_LIMIT = 100;

function toExpenseRecord(doc: JournalEntryDocument): ExpenseRecord | null {
  const expenseLine = doc.lines.find(
    (line) => isExpenseAccountCode(line.accountCode) && line.debit > 0,
  );
  if (!expenseLine) {
    return null;
  }

  return {
    id: doc._id.toString(),
    entryDate: new Date(doc.entryDate).toISOString().slice(0, 10),
    accountCode: expenseLine.accountCode,
    accountName: expenseLine.accountName,
    amount: expenseLine.debit,
    description: doc.description,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

export async function listExpenses(limit = EXPENSE_LIST_LIMIT): Promise<ExpenseRecord[]> {
  return withDb(async () => {
    const docs = await JournalEntryModel.find({ sourceType: "expense" })
      .select("entryDate description lines createdAt")
      .sort({ entryDate: -1, createdAt: -1 })
      .limit(limit)
      .lean<JournalEntryDocument[]>();

    return docs
      .map((doc) => toExpenseRecord(doc as JournalEntryDocument))
      .filter((row): row is ExpenseRecord => row !== null);
  });
}

export async function createExpense(input: {
  accountCode: string;
  amount: number;
  entryDate: Date;
  description: string;
}): Promise<ExpenseRecord> {
  const category = await findExpenseCategoryByCode(input.accountCode);
  if (!category) {
    throw new Error("Expense category not found");
  }

  const lines = buildCashExpenseJournalLines(
    { code: category.code, name: category.name },
    input.amount,
  );
  const idempotencyKey = `expense:${randomUUID()}`;

  const entry = await insertJournalEntry({
    entryDate: input.entryDate,
    description: input.description,
    sourceType: "expense",
    sourceId: null,
    idempotencyKey,
    lines,
  });

  if (!entry) {
    throw new Error("Failed to record expense");
  }

  const expenseLine = entry.lines.find(
    (line) => isExpenseAccountCode(line.accountCode) && line.debit > 0,
  );
  if (!expenseLine) {
    throw new Error("Invalid expense entry");
  }

  return {
    id: entry.id,
    entryDate: entry.entryDate.slice(0, 10),
    accountCode: expenseLine.accountCode,
    accountName: expenseLine.accountName,
    amount: expenseLine.debit,
    description: entry.description,
    createdAt: entry.createdAt,
  };
}