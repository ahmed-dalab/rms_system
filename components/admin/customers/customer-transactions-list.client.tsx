"use client";

import Link from "next/link";
import { Banknote, Receipt, type LucideIcon } from "lucide-react";
import { useMemo } from "react";

import { DeleteRowButton } from "@/components/admin/delete-row-button";
import { ManagerList } from "@/components/admin/manager-list";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { useMoneyFormatters } from "@/components/layout/currency-provider";
import { deleteCustomerTransactionAction } from "@/server/actions/customer.actions";
import type { CustomerRecord, CustomerTransactionRecord, CustomerTransactionType } from "@/types/customer";
import { cn } from "@/lib/utils";

export type CustomerTransactionRow = CustomerTransactionRecord & {
  customerName: string;
};

function formatEntryDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function enrichCustomerTransactions(
  transactions: CustomerTransactionRecord[],
  customers: CustomerRecord[],
): CustomerTransactionRow[] {
  const names = new Map(customers.map((c) => [c.id, c.name]));
  return transactions.map((tx) => ({
    ...tx,
    customerName: names.get(tx.customerId) ?? "Unknown customer",
  }));
}

type CustomerTransactionsListProps = {
  type: CustomerTransactionType;
  rows: CustomerTransactionRow[];
  actions?: React.ReactNode;
};

const emptyMeta: Record<
  CustomerTransactionType,
  { icon: LucideIcon; title: string; description: string }
> = {
  charge: {
    icon: Receipt,
    title: "No charges yet",
    description: "Manual charges and account orders appear here.",
  },
  payment: {
    icon: Banknote,
    title: "No payments yet",
    description: "Customer payments collected against their balance appear here.",
  },
};

export function CustomerTransactionsList({ type, rows, actions }: CustomerTransactionsListProps) {
  const { formatMoney } = useMoneyFormatters();
  const filtered = useMemo(
    () =>
      rows
        .filter((row) => row.type === type)
        .sort((a, b) => {
          const dateCmp = b.entryDate.localeCompare(a.entryDate);
          if (dateCmp !== 0) {
            return dateCmp;
          }
          return b.createdAt.localeCompare(a.createdAt);
        }),
    [rows, type],
  );

  const empty = emptyMeta[type];
  const isCharge = type === "charge";

  return (
    <ManagerList
      records={filtered}
      columns={[
        { label: "Date" },
        { label: "Customer" },
        { label: "Description" },
        { label: "Source" },
        { label: "Amount", align: "right" },
        { label: "", align: "right" },
      ]}
      summary={`${filtered.length} ${type}${filtered.length === 1 ? "" : "s"}`}
      searchLabel={`Search ${type}s`}
      searchText={({ customerName, description, entryDate, amount }) =>
        `${customerName} ${description} ${entryDate} ${amount}`
      }
      actions={actions ?? <span />}
      empty={{
        icon: empty.icon,
        title: empty.title,
        description: empty.description,
      }}
    >
      {(tx) => {
        const canDelete = !tx.orderId;

        return (
          <DataTableRow>
            <DataTableCell className="whitespace-nowrap text-muted-foreground">
              <time dateTime={tx.entryDate}>{formatEntryDate(tx.entryDate)}</time>
            </DataTableCell>
            <DataTableCell className="font-semibold">{tx.customerName}</DataTableCell>
            <DataTableCell className="max-w-[12rem] truncate">{tx.description}</DataTableCell>
            <DataTableCell>
              {tx.orderId ? (
                <Link href={`/admin/orders/${tx.orderId}`} className="text-sm text-primary hover:underline">
                  Order
                </Link>
              ) : (
                <span className="text-sm text-muted-foreground">Manual</span>
              )}
            </DataTableCell>
            <DataTableCell
              align="right"
              className={cn(
                "font-semibold tabular-nums",
                isCharge ? "text-foreground" : "text-success",
              )}
            >
              {isCharge ? "+" : "−"}
              {formatMoney(tx.amount)}
            </DataTableCell>
            <DataTableCell align="right">
              {canDelete ? (
                <DeleteRowButton
                  itemName={`${tx.type} · ${tx.customerName} · ${formatMoney(tx.amount)}`}
                  id={tx.id}
                  action={deleteCustomerTransactionAction}
                  description="Removes this entry, reverses the journal posting, and recalculates the customer balance."
                />
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </DataTableCell>
          </DataTableRow>
        );
      }}
    </ManagerList>
  );
}