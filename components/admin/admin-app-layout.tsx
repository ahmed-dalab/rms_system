import {
  AdminSidebar,
  AdminSidebarFallback,
} from "@/components/admin/admin-sidebar";
import { AppMainColumn } from "@/components/layout/app-main-column";
import {
  DashboardTopbar,
  DashboardTopbarFallback,
} from "@/components/layout/dashboard-topbar";
import { SidebarProvider } from "@/components/layout/sidebar-provider";
import {
  APP_MAIN_PADDING_CLASS,
  APP_SHELL_MAIN_CLASS,
} from "@/lib/constants/layout";
import { CurrencyProvider } from "@/components/layout/currency-provider";
import { requireRole } from "@/server/auth/guards";
import { getSettings } from "@/server/db/repositories/settings.repository";
import { cn } from "@/lib/utils";

type AdminAppLayoutProps = {
  children: React.ReactNode;
};

export async function AdminAppLayout({ children }: AdminAppLayoutProps) {
  const user = await requireRole("admin");
  const settings = await getSettings();

  return (
    <CurrencyProvider currency={settings.currencyCode}>
    <SidebarProvider>
      <div className="min-h-svh w-full bg-background">
        <AdminSidebar />
        <AppMainColumn>
          <DashboardTopbar user={user} portalLabel="Admin" />
          <main
            className={cn(
              "flex-1 overflow-y-auto",
              APP_SHELL_MAIN_CLASS,
              APP_MAIN_PADDING_CLASS,
            )}
          >
            {children}
          </main>
        </AppMainColumn>
      </div>
    </SidebarProvider>
    </CurrencyProvider>
  );
}

export function AdminAppLayoutFallback({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-svh w-full bg-background">
      <AdminSidebarFallback />
      <AppMainColumn>
        <DashboardTopbarFallback />
        <main className={`flex-1 overflow-y-auto ${APP_MAIN_PADDING_CLASS}`}>
          {children}
        </main>
      </AppMainColumn>
    </div>
  );
}
