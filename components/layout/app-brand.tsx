import Link from "next/link";

import { cn } from "@/lib/utils";

type AppBrandProps = {
  href: string;
  subtitle: string;
  className?: string;
};

export function AppBrand({ href, subtitle, className }: AppBrandProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-3 rounded-lg px-1 py-0.5 transition-opacity hover:opacity-95",
        className,
      )}
    >
      <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground shadow-md shadow-primary/25 ring-2 ring-primary/20">
        R
        <span className="absolute -inset-0.5 -z-10 rounded-xl bg-primary/30 blur-sm opacity-0 transition-opacity group-hover:opacity-100" />
      </span>
      <span className="min-w-0 leading-tight">
        <p className="truncate text-base font-semibold tracking-tight text-sidebar-foreground">
          RMS
        </p>
        <p className="truncate text-xs text-sidebar-muted">{subtitle}</p>
      </span>
    </Link>
  );
}