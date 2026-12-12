import {
  ArrowRight, Banknote, ChefHat, Clock3, ReceiptText,
  ShoppingBag, Table2, Users, UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";

import { RecentOrdersPanel } from "@/components/admin/dashboard/recent-orders-panel";
import { StatusBreakdownChart } from "@/components/admin/dashboard/status-breakdown-chart.client";
import { ReportRangePicker } from "@/components/admin/reports/report-range-picker.client";
import { RevenueChart } from "@/components/admin/reports/revenue-chart.client";
import { KpiStat } from "@/components/layout/kpi-stat";
import type { DashboardChartRange } from "@/lib/dashboard-range";
import { formatMoney } from "@/lib/format/currency";
import { percentChange } from "@/lib/percent-change";
import { requireRole } from "@/server/auth/guards";
import { countMenuItems } from "@/server/db/repositories/menu-item.repository";
import { listRecentOrders } from "@/server/db/repositories/order.repository";
import {
  getCalendarDayMetrics,
  getReportSummary,
  getTodayHourlyStats,
} from "@/server/db/repositories/report.repository";
import { listTables } from "@/server/db/repositories/table.repository";
import { listStaffMembers } from "@/server/db/repositories/user.repository";
import type { TopMenuItemStat } from "@/types/report";

export async function AdminDashboardContent({ chartRange }: { chartRange: DashboardChartRange }) {
  await requireRole("admin");
  const now = new Date();
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(now.getDate() - 1);
  const todaySummary = getReportSummary("today");
  const [today, yesterday, period, hourly, recentOrders, menuItemCount, tables, staff] =
    await Promise.all([
      todaySummary,
      getCalendarDayMetrics(yesterdayDate),
      chartRange === "today" ? todaySummary : getReportSummary(chartRange),
      chartRange === "today" ? getTodayHourlyStats() : undefined,
      listRecentOrders(8),
      countMenuItems(),
      listTables(),
      listStaffMembers(),
    ]);

  const shortcuts = [
    { title: "Menu items", href: "/admin/menu", icon: UtensilsCrossed, count: menuItemCount },
    { title: "Tables", href: "/admin/tables", icon: Table2, count: tables.length },
    { title: "Staff", href: "/admin/staff", icon: Users, count: staff.length },
  ];

  return (
    <div className="@container space-y-6">
      <section aria-label="Today" className="grid grid-cols-2 gap-3 @min-[54rem]:grid-cols-4 @min-[54rem]:gap-4">
        <KpiStat
          tone="revenue"
          icon={Banknote}
          label="Revenue today"
          value={formatMoney(today.paidRevenue)}
          changePercent={percentChange(today.paidRevenue, yesterday.paidRevenue)}
          hint={`${today.paidOrders} completed`}
          href="/admin/reports?range=today"
          hrefLabel="View today's sales report"
        />
        <KpiStat
          tone="orders"
          icon={ShoppingBag}
          label="Orders today"
          value={String(today.totalOrders)}
          changePercent={percentChange(today.totalOrders, yesterday.totalOrders)}
          hint={`${today.cancelledOrders} cancelled`}
          href="/admin/orders?filter=all"
          hrefLabel="View order history"
        />
        <KpiStat
          tone="average"
          icon={ReceiptText}
          label="Avg. order"
          value={today.paidOrders ? formatMoney(today.averagePaidTicket) : "—"}
          changePercent={today.paidOrders ? percentChange(today.averagePaidTicket, yesterday.averagePaidTicket) : null}
          hint="Completed today"
        />
        <KpiStat
          tone="open"
          icon={Clock3}
          label="Open orders"
          value={String(today.activeOrders)}
          hint={today.activeOrders ? "Currently in service" : "All caught up"}
          href="/admin/orders"
          hrefLabel="View order queue"
        />
      </section>

      <section aria-labelledby="performance" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="performance" className="text-xl font-semibold tracking-tight">Performance</h2>
          <ReportRangePicker current={chartRange} dashboard />
        </div>
        <div className="grid gap-4 @min-[48rem]:grid-cols-[minmax(0,1.8fr)_minmax(18rem,1fr)]">
          <RevenueChart
            key={chartRange}
            data={period.dailyRevenue}
            hourly={hourly?.filter((slot) => slot.hour <= now.getHours())}
          />
          <StatusBreakdownChart rows={period.statusBreakdown} />
        </div>
      </section>

      <div className="grid items-start gap-4 @min-[52rem]:grid-cols-[minmax(0,1.5fr)_minmax(20rem,1fr)]">
        <section className="surface">
          <PanelHeader title="Recent orders" href="/admin/orders?filter=all" link="All orders" />
          <RecentOrdersPanel orders={recentOrders} />
        </section>
        <div className="grid min-w-0 gap-4">
          <section className="surface">
            <PanelHeader title="Top sellers" href="/admin/menu" link="Menu" />
            <TopSellers items={period.topItems} range={chartRange} />
          </section>
          <nav aria-label="Manage restaurant" className="surface grid grid-cols-3 divide-x divide-border">
            {shortcuts.map(({ title, href, icon: Icon, count }) => (
              <Link key={href} href={href}
                className="flex flex-col items-center gap-1 rounded-xl py-4 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-primary">
                <Icon aria-hidden className="size-4" />
                <span className="text-base font-semibold text-foreground tabular-nums">{count}</span>
                {title}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

function PanelHeader({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-4 sm:px-5">
      <h2 className="surface-title">{title}</h2>
      <Link href={href} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
        {link}<ArrowRight aria-hidden className="size-3.5" />
      </Link>
    </div>
  );
}

function TopSellers({ items, range }: { items: TopMenuItemStat[]; range: DashboardChartRange }) {
  const label = range === "today" ? "Today" : range === "7d" ? "Last 7 days" : "Last 30 days";
  if (!items.length) {
    return (
      <p className="grid justify-items-center gap-3 p-8 text-center text-sm text-muted-foreground">
        <ChefHat aria-hidden className="size-8" />
        {label} · No completed sales
      </p>
    );
  }

  return (
    <div className="px-4 sm:px-5">
      <div className="flex justify-between pt-4 text-xs text-muted-foreground">
        <span>{label}</span><span>Revenue</span>
      </div>
      <ol className="divide-y divide-border/70 tabular-nums">
        {items.slice(0, 6).map((item, index) => (
          <li key={item.name} className="group flex items-center gap-3 py-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-xs font-semibold text-muted-foreground group-first:bg-accent group-first:text-primary">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={item.name}>{item.name}</p>
              <p className="text-xs text-muted-foreground">{item.quantitySold} sold</p>
            </div>
            <span className="text-right text-sm font-semibold">{formatMoney(item.revenue)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
