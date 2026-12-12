"use client";

import Link from "next/link";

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

export function SidebarNavLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
  disabled,
  nested = false,
}: SidebarNavLinkProps) {
  if (disabled) {
    return (
      <span
        className="flex h-10 cursor-not-allowed items-center gap-3 rounded-lg px-3 text-sm text-sidebar-muted"
        title="Coming soon"
      >
        <Icon className="size-[1.125rem] shrink-0 opacity-40" />
        {label}
      </span>
    );
  }

  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all",
        nested ? "h-9 text-[13px]" : "h-10",
        active
          ? "bg-primary/15 text-sidebar-foreground shadow-sm ring-1 ring-primary/20"
          : "text-sidebar-foreground/85 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
      )}
    >
      {active ? (
        <span
          className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary"
          aria-hidden
        />
      ) : null}
      {nested ? (
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            active ? "bg-primary" : "bg-sidebar-muted",
          )}
          aria-hidden
        />
      ) : (
        <Icon
          className={cn(
            "size-[1.125rem] shrink-0",
            active ? "text-primary" : "text-sidebar-muted",
          )}
        />
      )}
      {label}
    </Link>
  );
}