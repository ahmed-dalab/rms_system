import { Suspense } from "react";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { SettingsForm } from "@/components/admin/settings/settings-form.client";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/server/auth/guards";
import { getSettings } from "@/server/db/repositories/settings.repository";
import { listActiveTables } from "@/server/db/repositories/table.repository";

async function SettingsContent() {
  await requireRole("admin");
  const [settings, tables] = await Promise.all([getSettings(), listActiveTables()]);
  return (
    <SettingsForm
      settings={settings}
      tables={tables.map(({ id, label }) => ({ id, label }))}
    />
  );
}

export default function AdminSettingsPage() {
  return (
    <AdminPageShell title="Settings" description="Manage tax and ordering defaults for your restaurant.">
      <Suspense fallback={<Skeleton className="h-80 w-full max-w-4xl" />}>
        <SettingsContent />
      </Suspense>
    </AdminPageShell>
  );
}
