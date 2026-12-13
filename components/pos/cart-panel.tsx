"use client";

import { ChevronDown, ReceiptText } from "lucide-react";

import { CartLine } from "@/components/pos/cart-line";
import { SubmitBar } from "@/components/pos/submit-bar";
import { TotalsBlock } from "@/components/pos/totals-block";
import { AppSelect } from "@/components/forms/app-select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatOrderTableTitle } from "@/lib/format/order-display";
import { priceToCents, subtotalCentsFromLines } from "@/lib/format-money";
import type { MenuItemRecord } from "@/types/menu-item";
import type { TableRecord } from "@/types/table";

export type CartLineData = {
  item: MenuItemRecord;
  qty: number;
};

export type PendingUndoLine = {
  item: MenuItemRecord;
  qty: number;
};

type CartPanelProps = {
  vatBps: number;
  selectedTable: TableRecord | undefined;
  useTableLabel?: boolean;
  tableSelected: boolean;
  isTableBusy: boolean;
  cartLines: CartLineData[];
  pendingUndo: Record<string, PendingUndoLine>;
  itemCount: number;
  pending: boolean;
  canSend: boolean;
  errorMessage?: string;
  onChangeTable: () => void;
  onClearCart: () => void;
  onDecrement: (menuItemId: string) => void;
  onIncrement: (menuItemId: string) => void;
  onUndoRemove: (menuItemId: string) => void;
  notes: string;
  onNotesChange: (value: string) => void;
  customers?: { id: string; name: string }[];
  customerId: string;
  onCustomerChange: (customerId: string) => void;
  submitFormId?: string;
  className?: string;
  showSubmit?: boolean;
};

export function CartPanel({
  vatBps,
  selectedTable,
  useTableLabel,
  tableSelected,
  isTableBusy,
  cartLines,
  pendingUndo,
  itemCount,
  pending,
  canSend,
  errorMessage,
  onChangeTable,
  onClearCart,
  onDecrement,
  onIncrement,
  onUndoRemove,
  notes,
  onNotesChange,
  customers,
  customerId,
  onCustomerChange,
  submitFormId,
  className,
  showSubmit = true,
}: CartPanelProps) {
  const subtotalCents = subtotalCentsFromLines(
    cartLines.map((line) => ({
      unitPriceCents: priceToCents(line.item.price),
      qty: line.qty,
    })),
  );

  const undoIds = Object.keys(pendingUndo).filter(
    (id) => !cartLines.some((line) => line.item.id === id),
  );

  return (
    <div className={cn("flex min-h-0 flex-col", className)} aria-busy={pending}>
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-2">
        <div className="min-w-0 flex-1">
          <button type="button" disabled={pending} onClick={onChangeTable}
            className="flex min-h-11 max-w-full cursor-pointer items-center gap-2 text-lg font-semibold tracking-tight hover:text-primary">
            <span className="truncate">
              {selectedTable
                ? useTableLabel ? selectedTable.label : formatOrderTableTitle(selectedTable.label)
                : "Select table"}
            </span>
            <ChevronDown aria-hidden className="size-4 shrink-0" />
            <span className="sr-only">Change table</span>
          </button>
          {isTableBusy && <p className="pb-1 text-xs text-amber-800">Another order is open here</p>}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-11 shrink-0 text-muted-foreground"
          onClick={onClearCart}
          disabled={pending || (!itemCount && !notes)}
        >
          Clear
        </Button>
      </div>

      <div className="min-h-24 flex-1 overflow-y-auto" inert={pending}>
      <ul className="divide-y divide-border">
        {cartLines.length === 0 && undoIds.length === 0 ? (
          <li className="flex flex-col items-center gap-2 px-4 py-12 text-center text-sm text-muted-foreground">
            <ReceiptText className="size-8 text-muted-foreground/60" />
            Tap menu items to build the order.
          </li>
        ) : (
          <>
            {cartLines.map(({ item, qty }) => (
              <CartLine
                key={item.id}
                item={item}
                qty={qty}
                unitPriceCents={priceToCents(item.price)}
                onDecrement={() => onDecrement(item.id)}
                onIncrement={() => onIncrement(item.id)}
              />
            ))}
            {undoIds.map((id) => {
              const entry = pendingUndo[id];
              if (!entry) {
                return null;
              }
              return (
                <CartLine
                  key={`undo-${id}`}
                  item={entry.item}
                  qty={0}
                  unitPriceCents={priceToCents(entry.item.price)}
                  onDecrement={() => {}}
                  onIncrement={() => {}}
                  undo
                  onUndo={() => onUndoRemove(id)}
                />
              );
            })}
          </>
        )}
      </ul>

      {itemCount || notes ? (
        <div className="space-y-3 px-4 py-3">
          {customers && customers.length > 0 ? (
            <label className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                Customer (optional)
              </span>
              <AppSelect
                inputId="pos-customer"
                options={customers.map((c) => ({ value: c.id, label: c.name }))}
                value={customerId || null}
                onChange={onCustomerChange}
                disabled={pending}
                isClearable
                placeholder="Walk-in"
              />
            </label>
          ) : null}
          <Textarea
            value={notes}
            onChange={(event) => onNotesChange(event.target.value)}
            aria-label="Order notes"
            maxLength={300}
            placeholder="Add a note (optional)"
            rows={1}
            className="min-h-11 bg-card text-base shadow-xs"
          />
        </div>
      ) : null}
      </div>
      {itemCount > 0 && (
        <div className="shrink-0 border-t border-border px-4 pt-3">
          <TotalsBlock itemCount={itemCount} subtotalCents={subtotalCents} vatBps={vatBps} />
        </div>
      )}

      {showSubmit && itemCount > 0 ? (
        <SubmitBar
          canSend={canSend}
          pending={pending}
          tableSelected={tableSelected}
          errorMessage={errorMessage}
          formId={submitFormId}
        />
      ) : null}
    </div>
  );
}