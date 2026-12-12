"use client";

import { usePathname } from "next/navigation";

import { useSidebar } from "@/components/layout/sidebar-provider";
import { SidebarNavLink } from "@/components/layout/sidebar-nav-link";
import { WAITER_NAV_ITEMS } from "@/lib/constants/waiter-nav";

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/waiter/pos") {
    return pathname === "/waiter/pos" || pathname === "/waiter";
  }
  return pathname.startsWith(href);
}

export function WaiterSidebarNav() {
  const pathname = usePathname();
  const { setOpen } = useSidebar();

  return (
    <nav aria-label="Waiter navigation">
      <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-muted">
        Floor
      </p>
      <ul className="flex flex-col gap-1">
        {WAITER_NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <SidebarNavLink
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={isNavActive(pathname, item.href)}
              onNavigate={() => setOpen(false)}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}