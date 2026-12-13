import {
  buildCustomerPaymentJournalLines,
  buildManualCustomerChargeJournalLines,
} from "@/lib/accounting/customer-lines";
import {
  CustomerModel,
  type CustomerDocument,
} from "@/server/db/models/customer.model";
import {
  CustomerTransactionModel,
  type CustomerTransactionDocument,
} from "@/server/db/models/customer-transaction.model";
import {
  deleteJournalEntryByIdempotencyKey,
  insertJournalEntry,
} from "@/server/db/repositories/journal.repository";
import { withDb } from "@/server/db/with-db";
import type { CustomerRecord, CustomerTransactionRecord } from "@/types/customer";

function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function toCustomerRecord(doc: CustomerDocument): CustomerRecord {
  return {
    id: doc._id.toString(),
    name: doc.name,
    phone: doc.phone ?? null,
    email: doc.email ?? null,
    notes: doc.notes ?? null,
    balanceDue: doc.balanceDue,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

function toTransactionRecord(doc: CustomerTransactionDocument): CustomerTransactionRecord {
  return {
    id: doc._id.toString(),
    customerId: doc.customerId.toString(),
    type: doc.type as CustomerTransactionRecord["type"],
    amount: doc.amount,
    description: doc.description,
    orderId: doc.orderId?.toString() ?? null,
    entryDate: new Date(doc.entryDate).toISOString().slice(0, 10),
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

export async function listCustomers(): Promise<CustomerRecord[]> {
  return withDb(async () => {
    const docs = await CustomerModel.find().sort({ name: 1 }).lean<CustomerDocument[]>();
    return docs.map(toCustomerRecord);
  });
}

export async function findCustomerById(id: string): Promise<CustomerRecord | null> {
  return withDb(async () => {
    const doc = await CustomerModel.findById(id).lean<CustomerDocument>();
    return doc ? toCustomerRecord(doc) : null;
  });
}

export async function listCustomerTransactions(
  customerId: string,
  limit = 50,
): Promise<CustomerTransactionRecord[]> {
  return withDb(async () => {
    const docs = await CustomerTransactionModel.find({ customerId })
      .sort({ entryDate: -1, createdAt: -1 })
      .limit(limit)
      .lean<CustomerTransactionDocument[]>();
    return docs.map(toTransactionRecord);
  });
}

export async function listAllCustomerTransactions(): Promise<CustomerTransactionRecord[]> {
  return withDb(async () => {
    const docs = await CustomerTransactionModel.find()
      .sort({ entryDate: -1, createdAt: -1 })
      .lean<CustomerTransactionDocument[]>();
    return docs.map(toTransactionRecord);
  });
}

async function recomputeCustomerBalanceDue(
  customerId: CustomerTransactionDocument["customerId"],
): Promise<number> {
  const docs = await CustomerTransactionModel.find({ customerId })
    .select("type amount")
    .lean<Pick<CustomerTransactionDocument, "type" | "amount">[]>();

  let balance = 0;
  for (const doc of docs) {
    if (doc.type === "charge") {
      balance += doc.amount;
    } else {
      balance -= doc.amount;
    }
  }
  return roundMoney(balance);
}

function transactionIdempotencyKey(
  type: CustomerTransactionRecord["type"],
  transactionId: string,
): string {
  return type === "payment"
    ? `customer:payment:${transactionId}`
    : `customer:charge:${transactionId}`;
}

export async function deleteCustomerTransaction(transactionId: string): Promise<CustomerRecord> {
  return withDb(async () => {
    const tx = await CustomerTransactionModel.findById(transactionId);
    if (!tx) {
      throw new Error("Transaction not found");
    }
    if (tx.orderId) {
      throw new Error(
        "This charge came from a completed order. Adjust it from Orders instead of deleting here.",
      );
    }

    const customer = await CustomerModel.findById(tx.customerId);
    if (!customer) {
      throw new Error("Customer not found");
    }

    const idempotencyKey = transactionIdempotencyKey(
      tx.type as CustomerTransactionRecord["type"],
      tx._id.toString(),
    );
    await deleteJournalEntryByIdempotencyKey(idempotencyKey);
    await CustomerTransactionModel.deleteOne({ _id: tx._id });

    customer.balanceDue = await recomputeCustomerBalanceDue(customer._id);
    await customer.save();

    return toCustomerRecord(customer);
  });
}

export async function createCustomer(input: {
  name: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
}): Promise<CustomerRecord> {
  return withDb(async () => {
    const doc = await CustomerModel.create(input);
    return toCustomerRecord(doc);
  });
}

export async function updateCustomer(
  id: string,
  input: Partial<{ name: string; phone: string | null; email: string | null; notes: string | null }>,
): Promise<CustomerRecord | null> {
  return withDb(async () => {
    const doc = await CustomerModel.findByIdAndUpdate(id, { $set: input }, { new: true }).lean<CustomerDocument>();
    return doc ? toCustomerRecord(doc) : null;
  });
}

export async function recordCustomerPayment(input: {
  customerId: string;
  amount: number;
  entryDate: Date;
  description: string;
}): Promise<CustomerTransactionRecord> {
  return withDb(async () => {
    const customer = await CustomerModel.findById(input.customerId);
    if (!customer) {
      throw new Error("Customer not found");
    }
    const amount = roundMoney(input.amount);
    if (amount > customer.balanceDue + 0.009) {
      throw new Error("Payment exceeds balance due");
    }

    const tx = await CustomerTransactionModel.create({
      customerId: customer._id,
      type: "payment",
      amount,
      description: input.description,
      entryDate: input.entryDate,
    });

    const lines = buildCustomerPaymentJournalLines(amount);
    await insertJournalEntry({
      entryDate: input.entryDate,
      description: `Customer payment · ${customer.name}`,
      sourceType: "adjustment",
      sourceId: tx._id.toString(),
      idempotencyKey: `customer:payment:${tx._id.toString()}`,
      lines,
    });

    customer.balanceDue = roundMoney(Math.max(0, customer.balanceDue - amount));
    await customer.save();

    return toTransactionRecord(tx);
  });
}

export async function recordManualCustomerCharge(input: {
  customerId: string;
  amount: number;
  entryDate: Date;
  description: string;
}): Promise<CustomerTransactionRecord> {
  return withDb(async () => {
    const customer = await CustomerModel.findById(input.customerId);
    if (!customer) {
      throw new Error("Customer not found");
    }
    const amount = roundMoney(input.amount);

    const tx = await CustomerTransactionModel.create({
      customerId: customer._id,
      type: "charge",
      amount,
      description: input.description,
      entryDate: input.entryDate,
    });

    const lines = buildManualCustomerChargeJournalLines(amount);
    await insertJournalEntry({
      entryDate: input.entryDate,
      description: `Customer charge · ${customer.name}`,
      sourceType: "adjustment",
      sourceId: tx._id.toString(),
      idempotencyKey: `customer:charge:${tx._id.toString()}`,
      lines,
    });

    customer.balanceDue = roundMoney(customer.balanceDue + amount);
    await customer.save();

    return toTransactionRecord(tx);
  });
}

export async function recordOrderAccountCharge(input: {
  customerId: string;
  orderId: string;
  amount: number;
  entryDate: Date;
  description: string;
}): Promise<void> {
  await withDb(async () => {
    const existing = await CustomerTransactionModel.findOne({
      orderId: input.orderId,
      type: "charge",
    });
    if (existing) {
      return;
    }

    const customer = await CustomerModel.findById(input.customerId);
    if (!customer) {
      throw new Error("Customer not found");
    }

    const amount = roundMoney(input.amount);
    await CustomerTransactionModel.create({
      customerId: customer._id,
      type: "charge",
      amount,
      description: input.description,
      orderId: input.orderId,
      entryDate: input.entryDate,
    });

    customer.balanceDue = roundMoney(customer.balanceDue + amount);
    await customer.save();
  });
}