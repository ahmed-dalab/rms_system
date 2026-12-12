import { OrderModel } from "@/server/db/models/order.model";
import { withDb } from "@/server/db/with-db";
import type { OrderStatus } from "@/types/order";
import type {
  DailyRevenueStat,
  HourlyOrderStat,
  ReportRange,
  ReportSummary,
  StatusCount,
  TopMenuItemStat,
} from "@/types/report";

// Keep the chart buckets on the same local calendar as the KPI boundaries.
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

function startDateForRange(range: ReportRange, now: Date): Date | null {
  if (range === "all") {
    return null;
  }
  if (range === "today") {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  const days = range === "7d" ? 7 : 30;
  const start = new Date(now);
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);
  return start;
}

function dateKey(d: Date): string {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export async function getReportSummary(
  range: ReportRange,
): Promise<ReportSummary> {
  return withDb(async () => {
    const now = new Date();
    const from = startDateForRange(range, now);
    const createdAtFilter = from ? { createdAt: { $gte: from } } : {};

    const [orders, statusAgg, topItemsAgg, dailyAgg, activeOrders] =
      await Promise.all([
        OrderModel.find(createdAtFilter).lean(),
        OrderModel.aggregate<{ _id: OrderStatus; count: number }>([
          { $match: createdAtFilter },
          { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),
        OrderModel.aggregate<{
          _id: string;
          quantitySold: number;
          revenue: number;
        }>([
          {
            $match: {
              ...createdAtFilter,
              status: "paid",
            },
          },
          { $unwind: "$items" },
          {
            $group: {
              _id: "$items.name",
              quantitySold: { $sum: "$items.quantity" },
              revenue: {
                $sum: {
                  $multiply: ["$items.price", "$items.quantity"],
                },
              },
            },
          },
          { $sort: { quantitySold: -1 } },
          { $limit: 8 },
        ]),
        OrderModel.aggregate<{
          _id: string;
          revenue: number;
          orderCount: number;
        }>([
          {
            $match: {
              ...createdAtFilter,
              status: "paid",
            },
          },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: timeZone },
              },
              revenue: { $sum: "$subtotal" },
              orderCount: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        OrderModel.countDocuments({
          status: { $nin: ["paid", "cancelled"] },
        }),
      ]);

    const paidOrders = orders.filter((o) => o.status === "paid");
    const cancelledOrders = orders.filter((o) => o.status === "cancelled");
    const paidRevenue = paidOrders.reduce((sum, o) => sum + o.subtotal, 0);
    const averagePaidTicket =
      paidOrders.length > 0 ? paidRevenue / paidOrders.length : 0;

    const statusBreakdown: StatusCount[] = statusAgg.map((row) => ({
      status: row._id,
      count: row.count,
    }));

    const topItems: TopMenuItemStat[] = topItemsAgg.map((row) => ({
      name: row._id,
      quantitySold: row.quantitySold,
      revenue: row.revenue,
    }));

    const dailyRevenue: DailyRevenueStat[] = dailyAgg.map((row) => ({
      date: row._id,
      revenue: row.revenue,
      orderCount: row.orderCount,
    }));

    if (from) fillDailyGaps(dailyRevenue, from, now);

    return {
      range,
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      cancelledOrders: cancelledOrders.length,
      activeOrders,
      paidRevenue,
      averagePaidTicket,
      statusBreakdown,
      topItems,
      dailyRevenue,
    };
  });
}

/** Orders created today, grouped by hour (server local timezone). */
export async function getTodayHourlyStats(): Promise<HourlyOrderStat[]> {
  return withDb(async () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const rows = await OrderModel.aggregate<{
      _id: number;
      orderCount: number;
      completedRevenue: number;
    }>([
      { $match: { createdAt: { $gte: start } } },
      {
        $group: {
          _id: { $hour: { date: "$createdAt", timezone: timeZone } },
          orderCount: { $sum: 1 },
          completedRevenue: {
            $sum: {
              $cond: [{ $eq: ["$status", "paid"] }, "$subtotal", 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const byHour = new Map(rows.map((r) => [r._id, r]));
    const stats: HourlyOrderStat[] = [];
    for (let hour = 0; hour < 24; hour++) {
      const row = byHour.get(hour);
      stats.push({
        hour,
        orderCount: row?.orderCount ?? 0,
        completedRevenue: row?.completedRevenue ?? 0,
      });
    }
    return stats;
  });
}

export type CalendarDayMetrics = {
  totalOrders: number;
  paidOrders: number;
  paidRevenue: number;
  averagePaidTicket: number;
};

export async function getCalendarDayMetrics(
  day: Date,
): Promise<CalendarDayMetrics> {
  return withDb(async () => {
    const start = new Date(day);
    start.setHours(0, 0, 0, 0);
    const end = new Date(day);
    end.setHours(23, 59, 59, 999);
    const createdAtFilter = { createdAt: { $gte: start, $lte: end } };

    const orders = await OrderModel.find(createdAtFilter).lean();
    const paidOrders = orders.filter((o) => o.status === "paid");
    const paidRevenue = paidOrders.reduce((sum, o) => sum + o.subtotal, 0);
    const averagePaidTicket =
      paidOrders.length > 0 ? paidRevenue / paidOrders.length : 0;

    return {
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      paidRevenue,
      averagePaidTicket,
    };
  });
}

function fillDailyGaps(stats: DailyRevenueStat[], start: Date, today: Date) {
  const map = new Map(stats.map((s) => [s.date, s]));
  for (const d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    const key = dateKey(d);
    if (!map.has(key)) {
      stats.push({ date: key, revenue: 0, orderCount: 0 });
    }
  }
  stats.sort((a, b) => a.date.localeCompare(b.date));
}
