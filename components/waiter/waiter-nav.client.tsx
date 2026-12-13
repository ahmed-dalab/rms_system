"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { WAITER_NAV_ITEMS } from "@/lib/constants/waiter-nav";
import { cn } from "@/lib/utils";

export function WaiterNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Waiter navigation" className="flex h-full gap-2 sm:gap-5">
      {WAITER_NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-1.5 px-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-ring sm:gap-2 sm:px-3",
              active ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon aria-hidden className="size-[1.125rem]" />
            {label}
            {active && <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-primary" />}
          </Link>
        );
      })}
    </nav>
  );
}
