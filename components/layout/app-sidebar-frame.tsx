"use client";

import { cn } from "@/lib/utils";
import { APP_SIDEBAR_WIDTH_CLASS } from "@/lib/constants/layout";
import { useSidebar } from "@/components/layout/sidebar-provider";

type AppSidebarFrameProps = {
  brand: React.ReactNode;
  nav: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
};

export function AppSidebarFrame({
  brand,
  nav,
  footer,
  className,
}: AppSidebarFrameProps) {
  const { open, setOpen } = useSidebar();

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 cursor-pointer bg-slate-950/50 backdrop-blur-[2px] md:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sidebar-border/80 bg-sidebar text-sidebar-foreground shadow-xl shadow-black/20 transition-transform duration-200 ease-out md:translate-x-0",
          APP_SIDEBAR_WIDTH_CLASS,
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          className,
        )}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary/10 to-transparent" />
        <div className="relative flex shrink-0 flex-col gap-4 border-b border-sidebar-border/80 px-4 pb-4 pt-5">
          {brand}
        </div>
        <div className="relative flex-1 overflow-y-auto px-3 py-4">{nav}</div>
        {footer ? (
          <div className="relative border-t border-sidebar-border/80 px-4 py-4">
            {footer}
          </div>
        ) : null}
      </aside>
    </>
  );
}

export function AppSidebarFrameFallback() {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden border-r border-sidebar-border bg-sidebar md:block",
        APP_SIDEBAR_WIDTH_CLASS,
      )}
      aria-hidden
    />
  );
}