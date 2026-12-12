import { AppBrand } from "@/components/layout/app-brand";
import {
  AppSidebarFrame,
  AppSidebarFrameFallback,
} from "@/components/layout/app-sidebar-frame";
import { WaiterSidebarNav } from "@/components/waiter/waiter-sidebar-nav.client";

export function WaiterSidebar() {
  return (
    <AppSidebarFrame
      brand={<AppBrand href="/waiter/pos" subtitle="Waiter floor" />}
      nav={<WaiterSidebarNav />}
      footer={
        <p className="text-xs leading-relaxed text-sidebar-muted">
          Take orders fast — tables and tickets stay in sync with the kitchen
          office.
        </p>
      }
    />
  );
}

export function WaiterSidebarFallback() {
  return <AppSidebarFrameFallback />;
}