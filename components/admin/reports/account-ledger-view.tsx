import Link from "next/link";

import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/layout/data-table";
import { balanceSheetAccountPath } from "@/lib/accounting/balance-sheet-routes";
import { formatMoney } from "@/lib/format/currency";
import type { AccountLedgerDetail } from "@/types/accounting";

const activityDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function AccountLedgerView({ detail }: { detail: AccountLedgerDetail }) {
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">Type</dt>
          <dd className="font-medium capitalize">{detail.accountType}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Debits</dt>
          <dd className="font-medium tabular-nums">{formatMoney(detail.debitTotal)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Credits</dt>
          <dd className="font-medium tabular-nums">{formatMoney(detail.creditTotal)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Balance</dt>
          <dd className="text-lg font-bold tabular-nums text-primary">
            {formatMoney(detail.balance)}
          </dd>
        </div>
      </dl>

      {detail.note ? <p className="text-sm text-muted-foreground">{detail.note}</p> : null}

      {detail.pnlLines && detail.pnlLines.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Revenue & expense summary</h2>
          <DataTable>
            <DataTableHead>
              <DataTableHeaderCell>Account</DataTableHeaderCell>
              <DataTableHeaderCell align="right">Amount</DataTableHeaderCell>
            </DataTableHead>
            <DataTableBody>
              {detail.pnlLines.map((line) => (
                <DataTableRow key={line.accountCode}>
                  <DataTableCell>
                    <Link
                      href={balanceSheetAccountPath(line.accountCode, detail.asOf)}
                      className="font-medium text-primary hover:underline"
                    >
                      {line.accountName}
                    </Link>
                    <span className="ml-2 text-xs text-muted-foreground">{line.accountCode}</span>
                  </DataTableCell>
                  <DataTableCell align="right" className="font-medium tabular-nums">
                    {formatMoney(line.amount)}
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>
        </section>
      ) : null}

      {detail.activities.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">
            Recent journal entries ({detail.activities.length})
          </h2>
          <DataTable>
            <DataTableHead>
              <DataTableHeaderCell>Date</DataTableHeaderCell>
              <DataTableHeaderCell>Description</DataTableHeaderCell>
              <DataTableHeaderCell align="right">Debit</DataTableHeaderCell>
              <DataTableHeaderCell align="right">Credit</DataTableHeaderCell>
            </DataTableHead>
            <DataTableBody>
              {detail.activities.map((row) => (
                <DataTableRow key={row.entryId}>
                  <DataTableCell className="whitespace-nowrap text-muted-foreground">
                    <time dateTime={row.entryDate}>
                      {activityDate.format(new Date(row.entryDate))}
                    </time>
                  </DataTableCell>
                  <DataTableCell className="max-w-md">
                    <p>{row.description}</p>
                    {row.sourceType === "order" && row.sourceId ? (
                      <Link
                        href={`/admin/orders/${row.sourceId}`}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        View order
                      </Link>
                    ) : null}
                  </DataTableCell>
                  <DataTableCell align="right" className="tabular-nums">
                    {row.debit > 0 ? formatMoney(row.debit) : "—"}
                  </DataTableCell>
                  <DataTableCell align="right" className="tabular-nums">
                    {row.credit > 0 ? formatMoney(row.credit) : "—"}
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>
        </section>
      ) : detail.accountType !== "computed" ? (
        <p className="text-sm text-muted-foreground">No journal entries for this account yet.</p>
      ) : null}
    </div>
  );
}