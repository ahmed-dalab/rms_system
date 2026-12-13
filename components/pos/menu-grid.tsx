"use client";

import { Search } from "lucide-react";

import { EmptyState } from "@/components/layout/empty-state";
import { MenuItemCard } from "@/components/pos/menu-item-card";
import { Button } from "@/components/ui/button";
import type { MenuItemRecord } from "@/types/menu-item";

type MenuGridProps = {
  items: MenuItemRecord[];
  cart: Record<string, number>;
  onAddItem: (menuItemId: string) => void;
  onReset: () => void;
};

export function MenuGrid({ items, cart, onAddItem, onReset }: MenuGridProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <EmptyState
          icon={Search}
          title="No items match"
          action={<Button variant="outline" onClick={onReset}>Show all items</Button>}
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] sm:gap-4 sm:p-5">
      {items.map((item) => (
        <MenuItemCard
          key={item.id}
          item={item}
          qty={cart[item.id] ?? 0}
          onAdd={() => onAddItem(item.id)}
        />
      ))}
    </div>
  );
}