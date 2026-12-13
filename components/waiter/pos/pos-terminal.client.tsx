"use client";

import { ChevronDown, ChevronRight, ShoppingBag, Tag, Users, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import {
  useActionState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { EmptyState } from "@/components/layout/empty-state";
import { CartPanel, type PendingUndoLine } from "@/components/pos/cart-panel";
import { CategoryBar } from "@/components/pos/category-bar";
import { MenuGrid } from "@/components/pos/menu-grid";
import { TableSelector } from "@/components/pos/table-selector";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { OrderReceiptDialog } from "@/components/orders/order-receipt-dialog.client";
import { Toast } from "@/components/ui/toast";
import { useLgViewport } from "@/lib/hooks/use-lg-viewport";
import {
  formatMoneyFromCents,
  priceToCents,
  subtotalCentsFromLines,
  totalCentsWithVat,
} from "@/lib/format-money";
import { cn } from "@/lib/utils";
import {
  createOrderAction,
  type OrderActionState,
} from "@/server/actions/order.actions";
import type { MenuItemRecord } from "@/types/menu-item";
import type { RestaurantSettings } from "@/types/settings";
import type { TableRecord } from "@/types/table";

const initialState: OrderActionState = { ok: false, message: "" };
const UNDO_MS = 4000;
const POS_FORM_ID = "pos-order-form";

type CustomerOption = { id: string; name: string };

type PosTerminalProps = {
  settings: RestaurantSettings;
  tables: TableRecord[];
  menuItems: MenuItemRecord[];
  busyTableIds: string[];
  customers: CustomerOption[];
  portal: "waiter" | "admin";
};

export function PosTerminal({
  settings: { vatBps, defaultWaiterTableId },
  tables,
  menuItems,
  busyTableIds,
  customers,
  portal,
}: PosTerminalProps) {
  const waiter = portal === "waiter";
  const isLg = useLgViewport();
  const busy = useMemo(() => new Set(busyTableIds), [busyTableIds]);
  const defaultTable = waiter
    ? tables.find((t) => t.id === defaultWaiterTableId) ?? tables[0]
    : tables[0];
  const [tableId, setTableId] = useState<string | null>(defaultTable?.id ?? null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState("");
  const [pendingUndo, setPendingUndo] = useState<
    Record<string, PendingUndoLine>
  >({});
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [sent, setSent] = useState<{ id: string; table: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cartSheetOpen, setCartSheetOpen] = useState(false);
  const [tablePickerOpen, setTablePickerOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [receiptOrderId, setReceiptOrderId] = useState<string | null>(null);

  const undoTimers = useRef(new Map<string, number>());

  const selectedTable = tables.find((t) => t.id === tableId) ??
    (waiter && !Object.keys(cart).length ? defaultTable : undefined);
  const tableSelected = Boolean(selectedTable);

  const categories = useMemo(() => {
    const set = new Set(menuItems.map((m) => m.categoryName));
    return ["all", ...Array.from(set).sort()];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory =
        activeCategory === "all" || item.categoryName === activeCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, activeCategory, search]);

  const cartLines = useMemo(
    () =>
      menuItems
        .map((item) => ({ item, qty: cart[item.id] ?? 0 }))
        .filter((line) => line.qty > 0),
    [cart, menuItems],
  );

  const itemsPayload = useMemo(
    () =>
      cartLines.map((line) => ({
        menuItemId: line.item.id,
        quantity: line.qty,
      })),
    [cartLines],
  );

  const subtotalCents = subtotalCentsFromLines(
    cartLines.map((line) => ({
      unitPriceCents: priceToCents(line.item.price),
      qty: line.qty,
    })),
  );
  const totalCents = totalCentsWithVat(subtotalCents, vatBps);
  const itemCount = cartLines.reduce((sum, line) => sum + line.qty, 0);

  const clearUndoTimer = useCallback((menuItemId: string) => {
    const timer = undoTimers.current.get(menuItemId);
    if (timer) {
      window.clearTimeout(timer);
      undoTimers.current.delete(menuItemId);
    }
  }, []);

  const scheduleUndoExpiry = useCallback(
    (menuItemId: string) => {
      clearUndoTimer(menuItemId);
      const timer = window.setTimeout(() => {
        setPendingUndo((prev) => {
          if (!prev[menuItemId]) {
            return prev;
          }
          const next = { ...prev };
          delete next[menuItemId];
          return next;
        });
        undoTimers.current.delete(menuItemId);
      }, UNDO_MS);
      undoTimers.current.set(menuItemId, timer);
    },
    [clearUndoTimer],
  );

  useEffect(() => {
    const timers = undoTimers.current;
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const [sendError, setSendError] = useState("");
  const [, formAction, pending] = useActionState(
    async (previous: OrderActionState, data: FormData) => {
      setSendError("");
      const result = await createOrderAction(previous, data);
      if (result.ok && result.orderId) {
        handleClearCart();
        setCustomerId("");
        setCartSheetOpen(false);
        setReceiptOrderId(result.orderId);
        if (waiter && selectedTable) {
          setSent({ id: result.orderId, table: selectedTable.label });
          setSearch("");
          setActiveCategory("all");
        } else {
          setToastMessage("Order sent");
        }
      } else if (!result.ok) setSendError(result.message);
      return result;
    },
    initialState,
  );

  function adjustQty(menuItemId: string, delta: number) {
    if (pending) return;
    const qty = cart[menuItemId] ?? 0;
    const value = Math.max(0, Math.min(99, qty + delta));
    if (value === qty) return;
    if (sent) setSent(null);
    if (selectedTable && selectedTable.id !== tableId) setTableId(selectedTable.id);
    setSendError("");
    const next = { ...cart };
    if (value === 0) {
      delete next[menuItemId];
      const item = menuItems.find((m) => m.id === menuItemId);
      if (item) {
        setPendingUndo((prev) => ({ ...prev, [menuItemId]: { item, qty } }));
        scheduleUndoExpiry(menuItemId);
      }
    } else {
      next[menuItemId] = value;
      if (pendingUndo[menuItemId]) clearUndo(menuItemId);
    }
    setCart(next);
  }

  function clearUndo(menuItemId: string) {
    clearUndoTimer(menuItemId);
    setPendingUndo((prev) => {
      const next = { ...prev };
      delete next[menuItemId];
      return next;
    });
  }

  function handleUndoRemove(menuItemId: string) {
    const entry = pendingUndo[menuItemId];
    if (!entry || pending) return;
    clearUndo(menuItemId);
    setCart((prev) => ({ ...prev, [menuItemId]: entry.qty }));
  }

  function handleClearCart() {
    setCart({});
    setSendError("");
    setNotes("");
    setCustomerId("");
    setClearOpen(false);
    setPendingUndo({});
    for (const timer of undoTimers.current.values()) {
      window.clearTimeout(timer);
    }
    undoTimers.current.clear();
  }

  const cartPanelProps = {
    vatBps,
    selectedTable,
    useTableLabel: waiter,
    tableSelected,
    isTableBusy: !waiter && !!selectedTable && busy.has(selectedTable.id),
    cartLines,
    pendingUndo,
    itemCount,
    pending,
    canSend: !pending && itemCount > 0 && tableSelected,
    errorMessage: sendError,
    onChangeTable: () => setTablePickerOpen(true),
    onClearCart: () => setClearOpen(true),
    onDecrement: (id: string) => adjustQty(id, -1),
    onIncrement: (id: string) => adjustQty(id, 1),
    onUndoRemove: handleUndoRemove,
    notes,
    onNotesChange: setNotes,
    customers,
    customerId,
    onCustomerChange: setCustomerId,
  };

  if (tables.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <EmptyState
          icon={Users}
          title="No tables configured"
          description="Ask an admin to add tables before taking orders."
        />
      </div>
    );
  }

  if (menuItems.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <EmptyState
          icon={UtensilsCrossed}
          title="No menu items available"
          description="Ask an admin to add or enable menu items."
        />
      </div>
    );
  }

  const showMobileBar =
    !isLg && (itemCount > 0 || notes.length > 0 || Object.keys(pendingUndo).length > 0);

  return (
    <>
      <form id={POS_FORM_ID} action={formAction}>
        <input type="hidden" name="vatBps" value={vatBps} />
        <input type="hidden" name="items" value={JSON.stringify(itemsPayload)} />
        <input type="hidden" name="tableId" value={selectedTable?.id ?? ""} />
        <input type="hidden" name="notes" value={notes} />
        <input type="hidden" name="customerId" value={customerId} />
      </form>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section className="flex min-h-0 min-w-0 flex-1 flex-col">
          {sent && (
            <div role="status" className="flex shrink-0 items-center justify-between gap-2 bg-success-muted px-4 text-sm text-success-muted-foreground">
              <span className="truncate">Order sent · {sent.table}</span>
              <Link className="inline-flex min-h-11 shrink-0 items-center gap-1 font-semibold hover:underline"
                href={`/waiter/orders/${sent.id}`}>
                View order <ChevronRight className="size-4" />
              </Link>
            </div>
          )}
          <CategoryBar
            tableControl={waiter && (
              <Button
                variant="outline"
                disabled={pending}
                className="h-12 max-w-[50%] shrink-0 gap-2 rounded-xl px-3 text-base"
                aria-haspopup="dialog"
                aria-label={selectedTable ? `Change table: ${selectedTable.label}` : "Choose table"}
                onClick={() => setTablePickerOpen(true)}
              >
                <Tag className="text-primary" />
                <span className="truncate">{selectedTable?.label ?? "Choose table"}</span>
                <ChevronDown />
              </Button>
            )}
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            search={search}
            onSearchChange={setSearch}
          />
          <div
            key={`${activeCategory}:${search}`}
            inert={pending}
            className={cn(
              "min-h-0 flex-1 overflow-y-auto overscroll-contain",
              showMobileBar && !waiter && "pb-24",
            )}
          >
            <MenuGrid
              items={filteredItems}
              cart={cart}
              onAddItem={(id) => adjustQty(id, 1)}
              onReset={() => { setSearch(""); setActiveCategory("all"); }}
            />
          </div>
        </section>

        {isLg ? (
          <aside
            className={cn(
              "flex w-[360px] shrink-0 flex-col overflow-y-auto border-l border-border bg-card",
              "sticky top-0 h-[calc(100dvh-3.5rem)] max-h-[calc(100dvh-3.5rem)]",
            )}
          >
            <CartPanel {...cartPanelProps} submitFormId={POS_FORM_ID} className="h-full min-h-0" />
          </aside>
        ) : null}

        {showMobileBar ? (
          <div className={cn(
            "z-20 shrink-0 border-t border-border bg-card px-3 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))]",
            !waiter && "fixed inset-x-0 bottom-0",
          )}>
            <button
              type="button"
              onClick={() => setCartSheetOpen(true)}
              className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-2 rounded-xl bg-primary px-4 text-left font-semibold text-primary-foreground tabular-nums hover:bg-[var(--primary-hover)]"
            >
              <ShoppingBag className="size-5" aria-hidden />
              <span className="flex-1 text-sm">
                {itemCount ? `Review order (${itemCount})` : "View order"}
              </span>
              {itemCount > 0 && formatMoneyFromCents(totalCents)}
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>

      {!isLg ? (
        <Modal
          open={cartSheetOpen}
          onClose={() => setCartSheetOpen(false)}
          title="Review order"
          pending={pending}
          sheet
        >
          <CartPanel
            {...cartPanelProps}
            submitFormId={POS_FORM_ID}
            className="max-h-[calc(95dvh-5rem)] min-h-[45dvh]"
          />
        </Modal>
      ) : null}

      <Modal open={clearOpen} onClose={() => setClearOpen(false)}
        title="Clear this order?" description="This removes all items and notes from the current ticket.">
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" data-autofocus onClick={() => setClearOpen(false)}>Keep items</Button>
          <Button variant="destructive" onClick={() => { handleClearCart(); setCartSheetOpen(false); }}>Clear order</Button>
        </div>
      </Modal>

      <Modal
        open={tablePickerOpen}
        onClose={() => setTablePickerOpen(false)}
        title="Select table"
        description={waiter ? undefined : "Busy tables may already have an open order."}
      >
        {tablePickerOpen && (
          <TableSelector
            tables={tables}
            busyTableIds={busy}
            selectedTableId={selectedTable?.id ?? null}
            labelsOnly={waiter}
            onSelect={(id) => {
              setTableId(id);
              setSent(null);
              setSendError("");
              setTablePickerOpen(false);
            }}
          />
        )}
      </Modal>

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />

      <OrderReceiptDialog orderId={receiptOrderId} onClose={() => setReceiptOrderId(null)} />
    </>
  );
}