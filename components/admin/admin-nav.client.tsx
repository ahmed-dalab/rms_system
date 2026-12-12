"use client";

import { usePathname } from "next/navigation";

import { useSidebar } from "@/components/layout/sidebar-provider";
import { SidebarNavGroup } from "@/components/layout/sidebar-nav-group";
import { SidebarNavLink } from "@/components/layout/sidebar-nav-link";
import {
  ADMIN_NAV_ITEMS,
  ADMIN_NAV_SECTIONS,
} from "@/lib/constants/admin-nav";

export function AdminNav() {
  const pathname = usePathname();
  const { setOpen } = useSidebar();

  return (
    <nav className="space-y-5">
      {ADMIN_NAV_SECTIONS.map((section) => {
        const items = ADMIN_NAV_ITEMS.filter((item) => item.section === section);
        if (items.length === 0) {
          return null;
        }
        return (
          <div key={section}>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-muted">
              {section}
            </p>
            <ul className="flex flex-col gap-1">
              {items.map((item) => {
                if (item.children && item.children.length > 0) {
                  return (
                    <li key={item.href}>
                      <SidebarNavGroup
                        item={{ ...item, children: item.children }}
                        pathname={pathname}
                        onNavigate={() => setOpen(false)}
                      />
                    </li>
                  );
                }

                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : item.href === "/admin/pos"
                      ? pathname === "/admin/pos"
                      : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <SidebarNavLink
                      href={item.href}
                      label={item.label}
                      icon={item.icon}
                      active={isActive}
                      disabled={item.disabled}
                      onNavigate={() => setOpen(false)}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}