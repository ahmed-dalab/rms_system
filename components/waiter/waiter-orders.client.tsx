"use client";

import { ClipboardCheck, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { EmptyState } from "@/components/layout/empty-state";
import { OrderCard } from "@/components/orders/order-card";
import { countOrdersByStatus, ORDER_STATUS_FILTER_ORDER, ORDER_STATUS_META } from "@/components/orders/order-status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatOrderTableTitle } from "@/lib/format/order-display";
import { cn } from "@/lib/utils";
import type { OrderRecord, OrderStatus } from "@/types/order";

type WaiterOrdersProps = {
  orders: OrderRecord[];
  showAll: boolean;
  status: OrderStatus | null;
};

export function WaiterOrders({ orders, showAll, status }: WaiterOrdersProps) {
  const [search, setSearch] = useState("");
  const router = useRouter();
  const counts = countOrdersByStatus(orders);
  const options = ORDER_STATUS_FILTER_ORDER.filter((key) => counts[key] || key === status);
  const query = search.toLowerCase().trim();
  const visible = orders.filter((order) =>
    (!status || status === order.status) &&
    (!query || formatOrderTableTitle(order.tableLabel).toLowerCase().includes(query) ||
      order.items.some((item) => item.name.toLowerCase().includes(query))),
  );
  const base = showAll ? "/waiter/orders?filter=all" : "/waiter/orders";

  return (
    <section className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {showAll ? "All orders" : "Open orders"}
          <span className="ml-2 text-base font-medium text-muted-foreground tabular-nums">{visible.length}</span>
        </h1>
        <nav aria-label="Order list" className="flex rounded-xl border border-border bg-card p-1 shadow-xs">
          {["Open", "All orders"].map((label, i) => {
            const selected = showAll === (i === 1);
            return (
              <Link key={label} href={i ? "/waiter/orders?filter=all" : "/waiter/orders"}
                aria-current={selected ? "page" : undefined}
                onClick={() => setSearch("")}
                className={cn("inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold",
                  selected ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted")}>
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      {(orders.length > 0 || status) && (
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-44 flex-1 sm:max-w-sm">
            <Search className="absolute top-3.5 left-3 size-4 text-muted-foreground" aria-hidden />
            <Input aria-label="Search by table or dish" placeholder="Search by table or dish"
              value={search} onChange={(event) => setSearch(event.target.value)} className="h-11 pr-11 pl-10" />
            {search && (
              <Button size="icon" variant="ghost" className="absolute top-0 right-0 size-11"
                aria-label="Clear search" onClick={() => setSearch("")}><X /></Button>
            )}
          </div>
          {(status || options.length > 1) && (
            <select value={status ?? ""} aria-label="Order status"
              className="h-11 rounded-xl border border-input bg-card px-3 text-sm font-medium focus-visible:outline-ring"
              onChange={(event) => {
                const value = event.target.value;
                router.replace(value ? `${base}${showAll ? "&" : "?"}status=${value}` : base);
              }}>
              <option value="">All statuses</option>
              {options.map((key) => (
                <option key={key} value={key}>{ORDER_STATUS_META[key].label} ({counts[key]})</option>
              ))}
            </select>
          )}
        </div>
      )}
      {visible.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((order) => (
            <OrderCard key={order.id} order={order} detailHref={`/waiter/orders/${order.id}`} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ClipboardCheck}
          title={query || status ? "No matching orders" : showAll ? "No orders yet" : "No open orders"}
          action={query || status ? (
            <Button variant="outline" onClick={() => { setSearch(""); router.replace(base); }}>Clear filters</Button>
          ) : (
            <Button asChild><Link href="/waiter/pos">Take an order</Link></Button>
          )}
        />
      )}
    </section>
  );
}
