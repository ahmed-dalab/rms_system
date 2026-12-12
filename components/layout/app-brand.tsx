import { ChefHat } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

type AppBrandProps = {
  href: string;
  subtitle: string;
  className?: string;
  /** Icons-only sidebar: show mark only */
  compact?: boolean;
  onNavigate?: () => void;
};

export function AppBrand({
  href,
  subtitle,
  className,
  compact,
  onNavigate,
}: AppBrandProps) {
  return (
    <Link
      href={href}
      onNavigate={onNavigate}
      title={compact ? `RMS — ${subtitle}` : undefined}
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar-ring",
        className,
      )}
    >
      <ChefHat className="size-9 shrink-0 text-brand" strokeWidth={2.1} aria-hidden />
      <span className={cn("min-w-0", compact && "sr-only")}>
        <span className="block text-[1.375rem] leading-6 font-bold tracking-tight text-sidebar-foreground">
          RMS
        </span>
        <span className="mt-0.5 block truncate text-xs text-sidebar-muted">
          {subtitle}
        </span>
      </span>
    </Link>
  );
}