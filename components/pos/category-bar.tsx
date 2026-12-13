"use client";

import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type CategoryBarProps = {
  tableControl?: React.ReactNode;
  categories: string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
};

export function CategoryBar({
  tableControl,
  categories,
  activeCategory,
  onCategoryChange,
  search,
  onSearchChange,
}: CategoryBarProps) {
  return (
    <div className="sticky top-0 z-10 shrink-0 space-y-3 border-b border-border bg-background px-3 py-3 sm:px-5 sm:py-4">
      <div className="flex items-center gap-2 sm:gap-4">
        {tableControl}
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search menu"
            className={cn("h-12 rounded-xl bg-card pl-10 shadow-xs", search && "pr-11")}
            aria-label="Search menu"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-5" />
            </button>
          ) : null}
        </div>
      </div>
      {categories.length > 2 && (
        <div role="group" aria-label="Menu categories" className="flex gap-2 overflow-x-auto [scrollbar-width:thin]">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={activeCategory === cat}
              onClick={() => onCategoryChange(cat)}
              className={cn(
                "min-h-11 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors focus-visible:-outline-offset-2",
                activeCategory === cat
                  ? "border-secondary bg-secondary text-secondary-foreground"
                  : "border-border bg-card hover:border-primary/50",
              )}
            >
              {cat === "all" ? "All items" : cat}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}