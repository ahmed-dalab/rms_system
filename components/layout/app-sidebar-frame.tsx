"use client";

import { X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";

import { useSidebar } from "@/components/layout/sidebar-provider";
import {
  APP_SIDEBAR_WIDTH_COLLAPSED_CLASS,
  APP_SIDEBAR_WIDTH_EXPANDED_CLASS,
} from "@/lib/constants/layout";
import { cn } from "@/lib/utils";

type AppSidebarFrameProps = {
  brand: React.ReactNode;
  nav: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
};

function MobileDrawer({ children }: { children: React.ReactNode }) {
  const { setOpen } = useSidebar();
  const drawerRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;

    // The native modal handles focus containment, restoration and Escape.
    const desktop = window.matchMedia("(min-width: 48rem)");
    const close = () => setOpen(false);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawer.showModal();
    desktop.addEventListener("change", close);
    window.addEventListener("popstate", close);
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("popstate", close);
      document.body.style.overflow = previousOverflow;
      drawer.close();
    };
  }, [setOpen]);

  return (
    <dialog
      ref={drawerRef}
      aria-label="Navigation"
      onCancel={() => setOpen(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
      className="app-print-hide fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-fit max-w-none border-0 bg-transparent p-0 shadow-2xl backdrop:bg-black/45 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:starting:-translate-x-full"
    >
      {children}
    </dialog>
  );
}

export function AppSidebarFrame({
  brand,
  nav,
  footer,
  className,
}: AppSidebarFrameProps) {
  const { open, setOpen, collapsed } = useSidebar();

  const sidebar = (
    <aside
      id="app-sidebar"
      aria-label="Sidebar"
      className={cn(
        "app-print-hide flex-col overflow-hidden bg-sidebar text-sidebar-foreground",
        open
          ? "flex h-full w-[min(18rem,90vw)]"
          : "fixed inset-y-0 left-0 z-40 hidden md:flex motion-safe:transition-[width] motion-safe:duration-200 motion-safe:ease-out",
        !open &&
          (collapsed
            ? APP_SIDEBAR_WIDTH_COLLAPSED_CLASS
            : APP_SIDEBAR_WIDTH_EXPANDED_CLASS),
        className,
      )}
    >
      <div
        className={cn(
          "flex h-[4.75rem] shrink-0 items-center justify-between gap-3 border-b border-sidebar-border",
          collapsed ? "justify-center" : "px-5",
        )}
      >
        {brand}
        {open && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
            className="-mr-2 grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring"
          >
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>
      <div
        className={cn(
          "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain py-5 [scrollbar-width:thin] [color-scheme:dark]",
          collapsed ? "px-3 [&_nav>p]:sr-only" : "px-3.5",
        )}
      >
        {nav}
      </div>
      {footer && !collapsed && (
        <div className="border-t border-sidebar-border p-4">{footer}</div>
      )}
    </aside>
  );

  return open ? <MobileDrawer>{sidebar}</MobileDrawer> : sidebar;
}

export function AppSidebarFrameFallback() {
  return (
    <aside
      className={cn(
        "app-print-hide fixed inset-y-0 left-0 z-40 hidden bg-sidebar md:block",
        APP_SIDEBAR_WIDTH_EXPANDED_CLASS,
      )}
      aria-hidden
    />
  );
}