"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

import { useSidebar } from "@/components/layout/sidebar-provider";
import {
  SidebarNavLink,
  sidebarRowClass,
} from "@/components/layout/sidebar-nav-link";
import type { AdminNavItem } from "@/lib/constants/admin-nav";
import { cn } from "@/lib/utils";

type SidebarNavGroupProps = {
  item: AdminNavItem & { children: NonNullable<AdminNavItem["children"]> };
  pathname: string;
  onNavigate?: () => void;
};

export function SidebarNavGroup({
  item,
  pathname,
  onNavigate,
}: SidebarNavGroupProps) {
  const { collapsed } = useSidebar();
  const groupActive =
    item.children.some(
      (child) =>
        pathname === child.href || pathname.startsWith(`${child.href}/`),
    ) ||
    pathname === item.href ||
    pathname.startsWith(`${item.href}/`);
  const [open, setOpen] = useState(groupActive);
  const panelId = useId();
  const Icon = item.icon;

  // In the compact rail both destinations remain directly accessible.
  const links = (
    <ul
      id={panelId}
      aria-label={item.label}
      hidden={!collapsed && !open}
      className={cn(
        "space-y-1",
        !collapsed && "ml-[23px] border-l border-sidebar-border pl-2",
      )}
    >
      {item.children.map((child) => (
        <li key={child.href}>
          <SidebarNavLink
            href={child.href}
            label={collapsed ? `${item.label}: ${child.label}` : child.label}
            icon={child.icon ?? Icon}
            active={pathname === child.href}
            onNavigate={onNavigate}
            nested={!collapsed}
          />
        </li>
      ))}
    </ul>
  );

  if (collapsed) return links;

  return (
    <div className="space-y-1">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          sidebarRowClass,
          groupActive && "text-sidebar-foreground",
          groupActive && !open && "bg-sidebar-accent",
        )}
      >
        <Icon
          className={cn(
            "size-[1.1875rem] shrink-0 stroke-[1.8]",
            groupActive ? "text-orange-400" : "text-sidebar-muted",
          )}
        />
        <span className="flex-1 text-left">{item.label}</span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-sidebar-muted motion-safe:transition-transform",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>
      {links}
    </div>
  );
}