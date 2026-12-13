"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type SidebarContextValue = {
  /** Mobile drawer open */
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  /** md+ icons-only sidebar */
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  toggleCollapsed: () => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const toggle = useCallback(() => setOpen((value) => !value), []);
  const toggleCollapsed = useCallback(
    () => setCollapsed((value) => !value),
    [],
  );

  const value = useMemo(
    () => ({
      open,
      setOpen,
      toggle,
      // Keep the desktop preference, but always show labels in the drawer.
      collapsed: collapsed && !open,
      setCollapsed,
      toggleCollapsed,
    }),
    [open, toggle, collapsed, toggleCollapsed],
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}

/** Suspense fallback columns render with an expanded rail and no provider. */
export function useSidebarCollapsed() {
  return useContext(SidebarContext)?.collapsed ?? false;
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar must be used within SidebarProvider");
  }
  return ctx;
}