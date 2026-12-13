import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { AuditLogTable } from "@/components/admin/reports/audit-log-table";
import { requireRole } from "@/server/auth/guards";
import { listAuditLogs } from "@/server/db/repositories/audit.repository";

export async function AuditLogContent() {
  await requireRole("admin");
  const logs = await listAuditLogs();

  return (
    <AdminPageShell
      title="Audit log"
      description="Recent changes across orders, customers, settings, and finance."
    >
      <AuditLogTable logs={logs} />
    </AdminPageShell>
  );
}