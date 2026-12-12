"use client";

import { Minus, Plus } from "lucide-react";

import { formatMoneyFromCents } from "@/lib/format-money";
import type { MenuItemRecord } from "@/types/menu-item";

type CartLineProps = {
  item: MenuItemRecord;
  qty: number;
  unitPriceCents: number;
  onDecrement: () => void;
  onIncrement: () => void;
  undo?: boolean;
  onUndo?: () => void;
};

export function CartLine({
  item,
  qty,
  unitPriceCents,
  onDecrement,
  onIncrement,
  undo = false,
  onUndo,
}: CartLineProps) {
  if (undo) {
    return (
      <li className="flex min-h-12 items-center justify-between gap-2 px-4 py-2 text-sm">
        <span className="text-muted-foreground">Removed · {item.name}</span>
        <button
          type="button"
          onClick={onUndo}
          className="min-h-12 shrink-0 cursor-pointer rounded-md px-3 font-semibold text-primary underline-offset-2 hover:underline"
        >
          Undo
        </button>
      </li>
    );
  }

  return (
    <li className="space-y-2 px-4 py-3">
      <div className="flex justify-between gap-2 text-sm font-semibold">
        <p className="min-w-0 wrap-anywhere">{item.name}</p>
        <span className="tabular-nums">{formatMoneyFromCents(unitPriceCents * qty)}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground tabular-nums">
          {formatMoneyFromCents(unitPriceCents)} each
        </p>
        <div className="flex items-center rounded-xl bg-muted">
          <button
            type="button"
            className="flex size-11 cursor-pointer items-center justify-center rounded-xl hover:bg-accent hover:text-primary"
            onClick={onDecrement}
            aria-label={`Remove one ${item.name}`}
          >
            <Minus className="size-4" />
          </button>
          <span className="min-w-8 text-center text-sm font-semibold tabular-nums">
            {qty}
          </span>
          <button
            type="button"
            disabled={qty >= 99}
            className="flex size-11 cursor-pointer items-center justify-center rounded-xl hover:bg-accent hover:text-primary disabled:opacity-40"
            onClick={onIncrement}
            aria-label={`Add one ${item.name}`}
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </li>
  );
}