import { ChartColumn, Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { AdminDashboardContent } from "@/components/admin/dashboard/admin-dashboard-content";
import { AdminDashboardSkeleton } from "@/components/admin/dashboard/admin-dashboard-skeleton";
import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { Button } from "@/components/ui/button";
import { parseDashboardChartRange } from "@/lib/dashboard-range";

type AdminDashboardPageProps = {
  searchParams: Promise<{ range?: string }>;
};

export default function AdminDashboardPage(props: AdminDashboardPageProps) {
  return (
    <Suspense fallback={<AdminDashboardSkeleton />}>
      <Dashboard {...props} />
    </Suspense>
  );
}

async function Dashboard({
  searchParams,
}: AdminDashboardPageProps) {
  const { range: rangeParam } = await searchParams;
  const chartRange = parseDashboardChartRange(rangeParam);

  return (
    <AdminPageShell
      title="Dashboard"
      description={new Date().toLocaleDateString("en-US", { dateStyle: "full" })}
      actions={
        <>
          <Button asChild variant="outline">
            <Link href={`/admin/reports?range=${chartRange}`}><ChartColumn /> Reports</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/pos"><Plus /> New order</Link>
          </Button>
        </>
      }
    >
      <AdminDashboardContent chartRange={chartRange} />
    </AdminPageShell>
  );
}