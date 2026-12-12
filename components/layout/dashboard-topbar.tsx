import { LogoutButton } from "@/components/auth/logout-button";
import { SidebarBreadcrumb } from "@/components/layout/sidebar-breadcrumb";
import { SidebarTrigger } from "@/components/layout/sidebar-trigger";
import { UserChip } from "@/components/layout/user-chip";
import type { SessionUser } from "@/types/user";

type DashboardTopbarProps = {
  user: SessionUser;
  portalLabel: string;
};

// Both POS layouts calculate their available height from this 3.5rem bar.
const topbarClass =
  "app-print-hide sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 md:px-6 lg:px-8";

export function DashboardTopbar({ user, portalLabel }: DashboardTopbarProps) {
  return (
    <header className={topbarClass}>
      <div className="-ml-2 flex min-w-0 items-center gap-2.5 lg:gap-4">
        <SidebarTrigger />
        <span className="hidden h-5 w-px shrink-0 bg-border sm:block" aria-hidden />
        <SidebarBreadcrumb portalLabel={portalLabel} />
      </div>
      <div className="-mr-2 flex shrink-0 items-center gap-2 lg:gap-4">
        <UserChip user={user} />
        <span className="h-5 w-px bg-border" aria-hidden />
        <LogoutButton
          variant="ghost"
          className="rounded-lg px-2.5 text-[13px] text-muted-foreground [&_span]:hidden lg:[&_span]:inline"
        />
      </div>
    </header>
  );
}

export function DashboardTopbarFallback() {
  return (
    <header className={topbarClass} aria-hidden>
      <div className="h-5 w-36 rounded-md bg-muted motion-safe:animate-pulse" />
      <div className="h-8 w-20 rounded-lg bg-muted motion-safe:animate-pulse sm:w-40" />
    </header>
  );
}