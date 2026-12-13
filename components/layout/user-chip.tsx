import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types/user";

function initialsFor(name: string): string {
  const parts = name.split("@")[0].split(/[\s._-]+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]?.toUpperCase());
  return letters.join("") || "?";
}

type UserChipProps = {
  user: SessionUser;
  tone?: "light" | "dark";
  className?: string;
};

export function UserChip({ user, tone = "light", className }: UserChipProps) {
  const name = user.displayName?.trim() || user.email;

  return (
    <div title={name} className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-full bg-orange-100 text-xs font-semibold text-orange-900 ring-1 ring-orange-200/70 ring-inset"
      >
        {initialsFor(name)}
      </span>
      <div className="sr-only min-w-0 sm:not-sr-only">
        <p
          className={cn(
            "max-w-28 truncate text-[13px] leading-[18px] font-semibold lg:max-w-44",
            tone === "dark" ? "text-sidebar-foreground" : "text-foreground",
          )}
        >
          {name}
        </p>
        <p
          className={cn(
            "text-[11px] leading-4 capitalize",
            tone === "dark" ? "text-sidebar-muted" : "text-muted-foreground",
          )}
        >
          {user.role}
        </p>
      </div>
    </div>
  );
}
