"use client";

import { Armchair, Check } from "lucide-react";

import { formatOrderTableTitle } from "@/lib/format/order-display";
import { cn } from "@/lib/utils";
import type { TableRecord } from "@/types/table";

type TableSelectorProps = {
  tables: TableRecord[];
  busyTableIds: Set<string>;
  selectedTableId: string | null;
  labelsOnly?: boolean;
  onSelect: (tableId: string) => void;
};

export function TableSelector({
  tables,
  busyTableIds,
  selectedTableId,
  labelsOnly,
  onSelect,
}: TableSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {tables.map((table) => {
        const isBusy = busyTableIds.has(table.id);
        const isSelected = selectedTableId === table.id;
        return (
          <button
            key={table.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(table.id)}
            className={cn(
              "surface flex cursor-pointer flex-col items-start gap-2 p-3 text-left transition-colors hover:border-primary/60 focus-visible:outline-ring active:bg-accent",
              labelsOnly && "min-h-12 flex-row items-center justify-between",
              isSelected && "border-primary bg-accent ring-1 ring-primary",
            )}
          >
            {!labelsOnly && <span className="flex w-full items-center justify-between">
              <span className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium",
                isBusy ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-800",
              )}>
                <span className={cn("size-2 rounded-full", isBusy ? "bg-amber-500" : "bg-emerald-600")} />
                {isBusy ? "Busy" : "Free"}
              </span>
              {isSelected && <Check className="size-4 text-primary" aria-hidden />}
            </span>}
            <span className="font-semibold tracking-tight wrap-anywhere">
              {labelsOnly ? table.label : formatOrderTableTitle(table.label)}
            </span>
            {labelsOnly && isSelected && <Check className="size-4 shrink-0 text-primary" aria-hidden />}
            {!labelsOnly && <span className="mt-auto inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Armchair aria-hidden className="size-4" />
              {table.capacity} {table.capacity === 1 ? "seat" : "seats"}
            </span>}
          </button>
        );
      })}
    </div>
  );
}