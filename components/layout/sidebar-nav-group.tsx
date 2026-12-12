"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { SidebarNavLink } from "@/components/layout/sidebar-nav-link";
import type { AdminNavItem } from "@/lib/constants/admin-nav";
import { cn } from "@/lib/utils";

type SidebarNavGroupProps = {
  item: AdminNavItem & { children: NonNullable<AdminNavItem["children"]> };
  pathname: string;
  onNavigate?: () => void;
};

function isReportsChildActive(pathname: string, href: string): boolean {
  if (href === "/admin/reports") {
    return (
      pathname === "/admin/reports" ||
      (pathname.startsWith("/admin/reports") &&
        !pathname.startsWith("/admin/reports/balance-sheet"))
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNavGroup({
  item,
  pathname,
  onNavigate,
}: SidebarNavGroupProps) {
  const groupActive = pathname.startsWith(item.href);
  const [open, setOpen] = useState(groupActive);
  const panelId = useId();

  useEffect(() => {
    if (groupActive) {
      setOpen(true);
    }
  }, [groupActive]);

  const Icon = item.icon;

  return (
    <div className="space-y-1">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all",
          groupActive
            ? "bg-primary/10 text-sidebar-foreground"
            : "text-sidebar-foreground/85 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
        )}
      >
        <Icon
          className={cn(
            "size-[1.125rem] shrink-0",
            groupActive ? "text-primary" : "text-sidebar-muted",
          )}
        />
        <span className="flex-1 text-left">{item.label}</span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-sidebar-muted transition-transform",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>
      {open ? (
        <ul id={panelId} className="ml-3 flex flex-col gap-1 border-l border-sidebar-border pl-2">
          {item.children.map((child) => (
            <li key={child.href}>
              <SidebarNavLink
                href={child.href}
                label={child.label}
                icon={Icon}
                active={isReportsChildActive(pathname, child.href)}
                onNavigate={onNavigate}
                nested
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}