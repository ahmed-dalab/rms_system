import { Banknote, Clock3, ReceiptText, ShoppingBag } from "lucide-react";

import { StatusBreakdownChart } from "@/components/admin/dashboard/status-breakdown-chart.client";
import { RevenueChart } from "@/components/admin/reports/revenue-chart.client";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/layout/data-table";
import { EmptyState } from "@/components/layout/empty-state";
import { KpiStat } from "@/components/layout/kpi-stat";
import { formatMoney } from "@/lib/format/currency";
import type { ReportSummary } from "@/types/report";

export function ReportsDashboard({ summary }: { summary: ReportSummary }) {
  return (
    <div className="@container space-y-6">
      <div className="grid grid-cols-2 gap-3 @min-[54rem]:grid-cols-4 print:grid-cols-4">
        <KpiStat
          tone="revenue"
          icon={Banknote}
          label="Revenue"
          value={formatMoney(summary.paidRevenue)}
          hint={`${summary.paidOrders} completed orders`}
        />
        <KpiStat
          tone="orders"
          icon={ShoppingBag}
          label="Total orders"
          value={String(summary.totalOrders)}
          hint={`${summary.cancelledOrders} cancelled`}
        />
        <KpiStat
          tone="average"
          icon={ReceiptText}
          label="Avg. order"
          value={summary.paidOrders ? formatMoney(summary.averagePaidTicket) : "—"}
          hint="Completed orders only"
        />
        <KpiStat
          tone="open"
          icon={Clock3}
          label="Active now"
          value={String(summary.activeOrders)}
          hint="All open orders"
        />
      </div>

      <div className="grid gap-4 @min-[48rem]:grid-cols-[minmax(0,1.8fr)_minmax(18rem,1fr)] print:grid-cols-2">
        <RevenueChart key={summary.range} data={summary.dailyRevenue} />
        <StatusBreakdownChart rows={summary.statusBreakdown} />
      </div>

      <section className="space-y-3">
        <h2 className="surface-title">
          Top menu items
        </h2>
        {summary.topItems.length === 0 ? (
          <EmptyState title="No sales data for this period" />
        ) : (
          <DataTable>
            <DataTableHead>
              <DataTableHeaderCell>Item</DataTableHeaderCell>
              <DataTableHeaderCell align="right">Qty</DataTableHeaderCell>
              <DataTableHeaderCell align="right">Revenue</DataTableHeaderCell>
            </DataTableHead>
            <DataTableBody>
              {summary.topItems.map((item) => (
                <DataTableRow key={item.name}>
                  <DataTableCell className="font-medium">
                    {item.name}
                  </DataTableCell>
                  <DataTableCell align="right">{item.quantitySold}</DataTableCell>
                  <DataTableCell align="right" className="print-money font-medium">
                    {formatMoney(item.revenue)}
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>
        )}
      </section>
    </div>
  );
}
