import dynamic from "next/dynamic";
import { Suspense } from "react";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { PrintReportButton } from "@/components/admin/reports/print-report-button";
import { ReportsDashboard } from "@/components/admin/reports/reports-dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/server/auth/guards";
import { getReportSummary } from "@/server/db/repositories/report.repository";
import { reportRangeSchema } from "@/validations/report.schema";
import type { ReportRange } from "@/types/report";

const ReportRangePicker = dynamic(
  () =>
    import("@/components/admin/reports/report-range-picker.client").then(
      (mod) => mod.ReportRangePicker,
    ),
  { loading: () => <Skeleton className="h-9 w-48" /> },
);

type ReportsContentProps = {
  rangeParam?: string;
};

export async function ReportsContent({ rangeParam }: ReportsContentProps) {
  await requireRole("admin");
  const parsed = reportRangeSchema.safeParse(rangeParam ?? "7d");
  const range: ReportRange = parsed.success ? parsed.data : "7d";
  const summary = await getReportSummary(range);
  const start = summary.dailyRevenue.at(0)?.date;
  const end = summary.dailyRevenue.at(-1)?.date;
  const period = range === "all" ? "All time" : start === end ? start : `${start} – ${end}`;

  return (
    <AdminPageShell
      title="Sales overview"
      description={period}
      actions={
        <>
          <Suspense fallback={<Skeleton className="h-9 w-48" />}>
            <ReportRangePicker current={range} />
          </Suspense>
          <PrintReportButton />
        </>
      }
    >
      <div className="print-report">
        <ReportsDashboard summary={summary} />
      </div>
    </AdminPageShell>
  );
}
