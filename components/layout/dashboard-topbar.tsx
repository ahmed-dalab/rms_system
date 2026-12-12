import { LogoutButton } from "@/components/auth/logout-button";
import { SidebarTrigger } from "@/components/layout/sidebar-trigger";
import { UserChip } from "@/components/layout/user-chip";
import type { SessionUser } from "@/types/user";

type DashboardTopbarProps = {
  user: SessionUser;
  portalLabel: string;
};

export function DashboardTopbar({ user, portalLabel }: DashboardTopbarProps) {
  const displayName = user.displayName?.split(" ")[0] ?? "there";

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/80 bg-card/80 px-4 shadow-sm shadow-black/[0.03] backdrop-blur-md md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger />
        <div className="hidden min-w-0 sm:block">
          <p className="truncate text-sm font-semibold text-foreground">
            Welcome back, {displayName}
          </p>
          <p className="truncate text-xs text-muted-foreground">{portalLabel} portal</p>
        </div>
        <p className="truncate text-sm font-medium text-muted-foreground sm:hidden">
          {portalLabel}
        </p>
      </div>
      <div className="flex items-center gap-2 md:gap-3">
        <UserChip user={user} />
        <span className="hidden h-6 w-px bg-border md:block" aria-hidden />
        <LogoutButton variant="ghost" className="text-muted-foreground" />
      </div>
    </header>
  );
}

export function DashboardTopbarFallback() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card/90 px-4 md:px-8">
      <div className="h-9 w-40 animate-pulse rounded-lg bg-muted" />
      <div className="h-9 w-32 animate-pulse rounded-lg bg-muted" />
    </header>
  );
}