"use client";

import { vatLabel } from "@/lib/constants/tax";
import {
  formatMoneyFromCents,
  vatCentsFromSubtotal,
} from "@/lib/format-money";

type TotalsBlockProps = {
  itemCount: number;
  subtotalCents: number;
  vatBps: number;
};

export function TotalsBlock({ itemCount, subtotalCents, vatBps }: TotalsBlockProps) {
  const vatCents = vatCentsFromSubtotal(subtotalCents, vatBps);
  const totalCents = subtotalCents + vatCents;

  return (
    <div className="space-y-1.5 text-sm">
      <div className="flex items-center justify-between text-muted-foreground">
        <span>Subtotal · {itemCount} {itemCount === 1 ? "item" : "items"}</span>
        <span className="tabular-nums">
          {formatMoneyFromCents(subtotalCents)}
        </span>
      </div>
      <div className="flex items-center justify-between text-muted-foreground">
        <span>VAT ({vatLabel(vatBps)})</span>
        <span className="tabular-nums">{formatMoneyFromCents(vatCents)}</span>
      </div>
      <div className="flex items-center justify-between border-t border-dashed border-border pt-2">
        <span className="text-base font-semibold">Total</span>
        <span className="text-xl font-semibold tabular-nums">
          {formatMoneyFromCents(totalCents)}
        </span>
      </div>
    </div>
  );
}