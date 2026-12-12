/** Dashboard chart ranges (excludes “all time”). */
export const DASHBOARD_CHART_RANGES = ["today", "7d", "30d"] as const;

export type DashboardChartRange = (typeof DASHBOARD_CHART_RANGES)[number];

export function parseDashboardChartRange(
  value: string | undefined,
): DashboardChartRange {
  if (value === "today" || value === "30d") {
    return value;
  }
  return "7d";
}