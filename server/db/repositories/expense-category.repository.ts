import { DEFAULT_EXPENSE_CATEGORIES } from "@/lib/accounting/default-expense-categories";
import {
  ExpenseCategoryModel,
  type ExpenseCategoryDocument,
} from "@/server/db/models/expense-category.model";
import { withDb } from "@/server/db/with-db";
import type { ExpenseCategoryRecord } from "@/types/expense-category";

const CODE_MIN = 5100;
const CODE_MAX = 5999;

function toRecord(doc: ExpenseCategoryDocument): ExpenseCategoryRecord {
  return {
    id: doc._id.toString(),
    code: doc.code,
    name: doc.name,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

async function ensureSeeded(): Promise<void> {
  const count = await ExpenseCategoryModel.estimatedDocumentCount();
  if (count > 0) {
    return;
  }
  await ExpenseCategoryModel.insertMany(DEFAULT_EXPENSE_CATEGORIES, {
    ordered: false,
  }).catch(() => {
    /* ignore duplicate race on seed */
  });
}

async function allocateCode(): Promise<string> {
  const latest = await ExpenseCategoryModel.findOne()
    .sort({ code: -1 })
    .select("code")
    .lean<{ code: string }>();

  let candidate = latest ? Number.parseInt(latest.code, 10) + 1 : CODE_MIN;
  if (Number.isNaN(candidate)) {
    candidate = CODE_MIN;
  }

  for (; candidate <= CODE_MAX; candidate += 1) {
    const code = String(candidate);
    const taken = await ExpenseCategoryModel.exists({ code });
    if (!taken) {
      return code;
    }
  }

  throw new Error("No expense category codes available");
}

export async function listExpenseCategories(): Promise<ExpenseCategoryRecord[]> {
  return withDb(async () => {
    await ensureSeeded();
    const docs = await ExpenseCategoryModel.find()
      .sort({ code: 1 })
      .lean<ExpenseCategoryDocument[]>();
    return docs.map((doc) => toRecord(doc as ExpenseCategoryDocument));
  });
}

export async function findExpenseCategoryByCode(
  code: string,
): Promise<ExpenseCategoryRecord | null> {
  return withDb(async () => {
    await ensureSeeded();
    const doc = await ExpenseCategoryModel.findOne({ code }).lean<ExpenseCategoryDocument>();
    return doc ? toRecord(doc as ExpenseCategoryDocument) : null;
  });
}

export async function createExpenseCategory(
  name: string,
): Promise<ExpenseCategoryRecord> {
  return withDb(async () => {
    await ensureSeeded();
    const code = await allocateCode();
    const doc = await ExpenseCategoryModel.create({
      code,
      name: name.trim(),
    });
    return toRecord(doc);
  });
}