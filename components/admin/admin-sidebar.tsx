import { AdminNav } from "@/components/admin/admin-nav.client";
import { AppBrand } from "@/components/layout/app-brand";
import {
  AppSidebarFrame,
  AppSidebarFrameFallback,
} from "@/components/layout/app-sidebar-frame";

export function AdminSidebar() {
  return (
    <AppSidebarFrame
      brand={<AppBrand href="/admin" subtitle="Administration" />}
      nav={<AdminNav />}
      footer={
        <p className="text-xs leading-relaxed text-sidebar-muted">
          Manage menu, floor, and staff from one place.
        </p>
      }
    />
  );
}

export function AdminSidebarFallback() {
  return <AppSidebarFrameFallback />;
}
