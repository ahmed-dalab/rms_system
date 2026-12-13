"use client";

import { usePathname } from "next/navigation";

import { useSidebar } from "@/components/layout/sidebar-provider";
import { SidebarNavGroup } from "@/components/layout/sidebar-nav-group";
import { SidebarNavLink } from "@/components/layout/sidebar-nav-link";
import { ADMIN_NAV_ITEMS, ADMIN_NAV_SECTIONS } from "@/lib/constants/admin-nav";
import { cn } from "@/lib/utils";

export function AdminNav() {
  const pathname = usePathname();
  const { setOpen, collapsed } = useSidebar();
  const closeDrawer = () => setOpen(false);

  return (
    <nav
      aria-label="Admin navigation"
      className={collapsed ? "space-y-3" : "space-y-6"}
    >
      {ADMIN_NAV_SECTIONS.map((section, index) => {
        const items = ADMIN_NAV_ITEMS.filter((item) => item.section === section);
        return (
          <div key={section}>
            {index > 0 && !collapsed && (
              <p className="mb-2 px-3.5 text-[10.5px] font-semibold tracking-[0.13em] text-sidebar-muted uppercase">
                {section}
              </p>
            )}
            <ul
              aria-label={section}
              className={cn(
                "space-y-1",
                collapsed && index > 0 && "border-t border-sidebar-border pt-3",
              )}
            >
              {items.map((item) => (
                <li key={item.href}>
                  {item.children?.length ? (
                    <SidebarNavGroup
                      key={pathname}
                      item={{ ...item, children: item.children }}
                      pathname={pathname}
                      onNavigate={closeDrawer}
                    />
                  ) : (
                    <SidebarNavLink
                      href={item.href}
                      label={item.label}
                      icon={item.icon}
                      active={
                        !item.children?.length &&
                        (pathname === item.href ||
                          (item.href !== "/admin" &&
                            pathname.startsWith(`${item.href}/`)))
                      }
                      disabled={item.disabled}
                      onNavigate={closeDrawer}
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}