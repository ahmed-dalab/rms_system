"use client";

import { Plus } from "lucide-react";
import Image from "next/image";

import { formatMoney } from "@/lib/format-money";
import { cn } from "@/lib/utils";
import type { MenuItemRecord } from "@/types/menu-item";

type MenuItemCardProps = {
  item: MenuItemRecord;
  qty: number;
  onAdd: () => void;
};

function canOptimizeImage(url: string): boolean {
  try {
    return new URL(url).hostname.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

export function MenuItemCard({ item, qty, onAdd }: MenuItemCardProps) {
  const useNextImage = item.imageUrl ? canOptimizeImage(item.imageUrl) : false;

  return (
    <button
      type="button"
      aria-label={`Add ${item.name}, ${formatMoney(item.price)}${qty ? `, ${qty} in order` : ""}`}
      disabled={qty >= 99}
      onClick={onAdd}
      className={cn(
        "surface group relative flex min-h-28 w-full cursor-pointer flex-col overflow-hidden text-left transition-shadow hover:shadow-md focus-visible:outline-ring active:bg-accent motion-safe:active:scale-[0.98]",
        qty > 0 && "border-primary bg-accent/55 ring-1 ring-primary",
      )}
    >
      {item.imageUrl ? (
        <div className="relative aspect-[3/2] w-full bg-muted">
          {useNextImage ? (
            <Image
              src={item.imageUrl}
              alt=""
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 200px"
              className="object-cover"
              loading="lazy"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imageUrl}
              alt=""
              className="size-full object-cover"
              loading="lazy"
            />
          )}
        </div>
      ) : (
        <span className="px-3 pt-3 text-xs text-muted-foreground">{item.categoryName}</span>
      )}
      <div className="flex w-full flex-1 flex-col gap-2 p-3">
        <span className="text-[15px] leading-snug font-semibold wrap-anywhere">
          {item.name}
        </span>
        <span className="mt-auto flex flex-wrap items-center justify-between gap-1 text-sm font-semibold tabular-nums">
          {formatMoney(item.price)}
          <span className={cn(
            "inline-flex min-h-8 items-center justify-center gap-1 rounded-full px-2",
            qty ? "bg-primary text-primary-foreground" : "bg-accent text-primary",
          )}>
            {qty > 0 && qty}
            {qty < 99 && <Plus className="size-4" aria-hidden />}
          </span>
        </span>
      </div>
    </button>
  );
}