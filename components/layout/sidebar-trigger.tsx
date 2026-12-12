"use client";

import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { useSidebar } from "@/components/layout/sidebar-provider";
import { Button } from "@/components/ui/button";

export function SidebarTrigger() {
  const { open, toggle, collapsed, toggleCollapsed } = useSidebar();
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-10 shrink-0 rounded-lg md:hidden [&_svg]:size-5"
        onClick={toggle}
        aria-controls="app-sidebar"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Open navigation menu"
      >
        <Menu aria-hidden />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="hidden size-9 shrink-0 rounded-lg text-muted-foreground md:inline-flex [&_svg]:size-[18px]"
        onClick={toggleCollapsed}
        title={label}
        aria-label={label}
        aria-controls="app-sidebar"
        aria-expanded={!collapsed}
      >
        {collapsed ? (
          <PanelLeftOpen aria-hidden />
        ) : (
          <PanelLeftClose aria-hidden />
        )}
      </Button>
    </>
  );
}