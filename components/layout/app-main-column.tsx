"use client";

import { useSidebarCollapsed } from "@/components/layout/sidebar-provider";
import {
  APP_MAIN_OFFSET_COLLAPSED_CLASS,
  APP_MAIN_OFFSET_EXPANDED_CLASS,
} from "@/lib/constants/layout";
import { cn } from "@/lib/utils";

type AppMainColumnProps = {
  children: React.ReactNode;
  withSidebar?: boolean;
  className?: string;
};

/** Main column beside fixed sidebar — full viewport height */
export function AppMainColumn({
  children,
  withSidebar = true,
  className,
}: AppMainColumnProps) {
  const collapsed = useSidebarCollapsed();

  return (
    <div
      className={cn(
        "flex min-h-svh w-full min-w-0 flex-col motion-safe:transition-[padding-left] motion-safe:duration-200 motion-safe:ease-out print:pl-0!",
        withSidebar &&
          (collapsed
            ? APP_MAIN_OFFSET_COLLAPSED_CLASS
            : APP_MAIN_OFFSET_EXPANDED_CLASS),
        className,
      )}
    >
      {children}
    </div>
  );
}