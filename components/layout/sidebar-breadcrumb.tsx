"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { getAdminNavItem, getAdminNavLeaf } from "@/lib/constants/admin-nav";
import { WAITER_NAV_ITEMS } from "@/lib/constants/waiter-nav";
import { cn } from "@/lib/utils";

export function SidebarBreadcrumb({ portalLabel }: { portalLabel: string }) {
  const pathname = usePathname();
  const adminItem = getAdminNavItem(pathname);
  const adminLeaf = getAdminNavLeaf(pathname);
  const item =
    adminItem ??
    WAITER_NAV_ITEMS.find(
      ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
    );
  const leafLabel = adminLeaf?.label;
  const detail =
    adminItem && leafLabel && leafLabel !== adminItem.label
      ? leafLabel
      : pathname.includes("/orders/")
        ? "Order details"
        : null;
  const home = adminItem ? "/admin" : "/waiter/pos";

  function ancestor(label: string, href: string) {
    return (
      <li
        className={cn(
          "hidden shrink-0 items-center gap-2 text-muted-foreground",
          detail && href === home ? "lg:flex" : "sm:flex",
        )}
      >
        {href === pathname ? (
          label
        ) : (
          <Link
            href={href}
            className="rounded py-1 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            {label}
          </Link>
        )}
        <ChevronRight className="size-3.5 opacity-65" aria-hidden />
      </li>
    );
  }

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-2 text-sm">
        {item && ancestor(portalLabel, home)}
        {item && detail && ancestor(item.label, item.href)}
        <li aria-current="page" className="truncate font-medium text-foreground">
          {detail ?? item?.label ?? portalLabel}
        </li>
      </ol>
    </nav>
  );
}
