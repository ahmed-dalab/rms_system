"use client";

import { useSidebar } from "@/components/layout/sidebar-provider";
import { AppBrand } from "@/components/layout/app-brand";

type AppBrandSidebarProps = {
  href: string;
  subtitle: string;
};

export function AppBrandSidebar({ href, subtitle }: AppBrandSidebarProps) {
  const { collapsed, setOpen } = useSidebar();
  return (
    <AppBrand
      href={href}
      subtitle={subtitle}
      compact={collapsed}
      onNavigate={() => setOpen(false)}
    />
  );
}