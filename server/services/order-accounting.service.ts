import { priceToCents, vatCentsFromSubtotal } from "@/lib/format-money";
import { RECEIVABLE_ACCOUNT_CODE } from "@/lib/accounting/customer-lines";
import { getAccountDefinition } from "@/lib/accounting/chart-of-accounts";
import { assertJournalLinesBalanced } from "@/lib/accounting/balances";
import { findOrderById } from "@/server/db/repositories/order.repository";
import { insertJournalEntry } from "@/server/db/repositories/journal.repository";
import type { OrderRecord } from "@/types/order";

function saleJournalLines(order: OrderRecord) {
  const { subtotal, vatBps, paymentMethod } = order;
  const asset =
    paymentMethod === "account"
      ? getAccountDefinition(RECEIVABLE_ACCOUNT_CODE)
      : getAccountDefinition("1000");
  const revenue = getAccountDefinition("4000");
  const vat = getAccountDefinition("2100");
  if (!asset || !revenue || !vat) {
    throw new Error("Chart of accounts is incomplete");
  }

  const subtotalCents = priceToCents(subtotal);
  const vatCents = vatCentsFromSubtotal(subtotalCents, vatBps);

  const lines = [
    {
      accountCode: asset.code,
      accountName: asset.name,
      debit: (subtotalCents + vatCents) / 100,
      credit: 0,
    },
    {
      accountCode: revenue.code,
      accountName: revenue.name,
      debit: 0,
      credit: subtotalCents / 100,
    },
    {
      accountCode: vat.code,
      accountName: vat.name,
      debit: 0,
      credit: vatCents / 100,
    },
  ];

  assertJournalLinesBalanced(lines);
  return lines;
}

export async function postOrderSaleJournal(orderId: string): Promise<void> {
  const order = await findOrderById(orderId);
  if (!order || order.status !== "paid") {
    return;
  }

  const lines = saleJournalLines(order);
  const entryDate = new Date(order.updatedAt);

  await insertJournalEntry({
    entryDate,
    description: `Order completed · Table ${order.tableLabel}`,
    sourceType: "order",
    sourceId: order.id,
    idempotencyKey: `order:${order.id}:paid`,
    lines,
  });
}

export async function postOrderSaleReversalJournal(
  order: OrderRecord,
): Promise<void> {
  if (order.status !== "cancelled") {
    return;
  }

  const lines = saleJournalLines(order).map((line) => ({
    ...line,
    debit: line.credit,
    credit: line.debit,
  }));

  assertJournalLinesBalanced(lines);

  await insertJournalEntry({
    entryDate: new Date(),
    description: `Order cancelled (reversal) · Table ${order.tableLabel}`,
    sourceType: "order",
    sourceId: order.id,
    idempotencyKey: `order:${order.id}:cancelled`,
    lines,
  });
}

export async function handleOrderAccountingOnStatusChange(
  before: OrderRecord,
  after: OrderRecord,
): Promise<void> {
  if (before.status === after.status) {
    return;
  }

  if (after.status === "paid" && before.status !== "paid") {
    await postOrderSaleJournal(after.id);
    return;
  }

  if (
    after.status === "cancelled" &&
    before.status === "paid"
  ) {
    await postOrderSaleReversalJournal(after);
  }
}