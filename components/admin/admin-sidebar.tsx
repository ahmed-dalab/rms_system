import { AdminNav } from "@/components/admin/admin-nav.client";
import { AppBrandSidebar } from "@/components/layout/app-brand-sidebar";
import {
  AppSidebarFrame,
  AppSidebarFrameFallback,
} from "@/components/layout/app-sidebar-frame";

export function AdminSidebar() {
  return (
    <AppSidebarFrame
      brand={<AppBrandSidebar href="/admin" subtitle="Administration" />}
      nav={<AdminNav />}
    />
  );
}

export function AdminSidebarFallback() {
  return <AppSidebarFrameFallback />;
}
