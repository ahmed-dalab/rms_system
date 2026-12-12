"use client";

import Link from "next/link";

import { useSidebar } from "@/components/layout/sidebar-provider";
import { cn } from "@/lib/utils";

type SidebarNavLinkProps = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  onNavigate?: () => void;
  disabled?: boolean;
  /** Indented child link inside a nav group */
  nested?: boolean;
};

export const sidebarRowClass =
  "relative flex h-11 w-full cursor-pointer items-center gap-3 rounded-[10px] px-3.5 text-sm font-medium whitespace-nowrap text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/65 hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring";

export function SidebarNavLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
  disabled,
  nested = false,
}: SidebarNavLinkProps) {
  const { collapsed } = useSidebar();

  if (disabled) {
    return (
      <span
        aria-disabled
        className={cn(
          "flex h-11 cursor-not-allowed items-center gap-3 rounded-lg px-3.5 text-sm text-sidebar-muted/70",
          collapsed && "justify-center px-0",
        )}
      >
        <Icon className="size-[1.125rem] shrink-0" />
        <span className={cn(collapsed && "sr-only")}>{label}</span>
      </span>
    );
  }

  return (
    <Link
      href={href}
      onNavigate={onNavigate}
      title={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        sidebarRowClass,
        collapsed && "justify-center px-0",
        nested && "h-10 px-3 text-[13px]",
        active &&
          "bg-sidebar-accent font-semibold text-sidebar-accent-foreground hover:bg-sidebar-accent",
      )}
    >
      {active && !nested && (
        <span
          className="absolute left-0 h-5 w-[3px] rounded-r-full bg-brand"
          aria-hidden
        />
      )}
      {nested ? (
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            active ? "bg-orange-400" : "bg-sidebar-muted/60",
          )}
          aria-hidden
        />
      ) : (
        <Icon
          className={cn(
            "size-[1.1875rem] shrink-0 stroke-[1.8]",
            active ? "text-orange-400" : "text-sidebar-muted",
          )}
        />
      )}
      <span className={cn("truncate", collapsed && "sr-only")}>{label}</span>
    </Link>
  );
}