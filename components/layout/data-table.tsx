"use client";

import { ChevronDown, Loader2 } from "lucide-react";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ColumnLabels = createContext<ReactNode[]>([]);
const PAGE_SIZE = 12;

type DataTableProps = {
  children: React.ReactNode;
  className?: string;
};

export function DataTable({ children, className }: DataTableProps) {
  // Reuse the column headings for mobile cards, including server-rendered rows.
  const [head] = Children.toArray(children);
  const labels = isValidElement<{ children: ReactNode }>(head)
    ? Children.map(head.props.children, (cell) => {
        if (!isValidElement<{ children: ReactNode }>(cell)) return null;
        const label = cell.props.children;
        return typeof label === "string" ? label.trim() || "Actions" : label;
      })
    : [];

  return (
    <div
      className={cn(
        "min-w-0 md:max-h-[72svh] md:overflow-auto md:rounded-2xl md:border md:border-border md:bg-card md:shadow-xs print:max-h-none print:overflow-visible print:shadow-none",
        className,
      )}
    >
      <ColumnLabels.Provider value={labels ?? []}>
        <table role="table" className="block w-full text-sm md:table print:table">
          {children}
        </table>
      </ColumnLabels.Provider>
    </div>
  );
}

export function DataTableHead({ children }: { children: React.ReactNode }) {
  return (
    <thead role="rowgroup" className="max-md:sr-only md:sticky md:top-0 md:z-10 print:static print:not-sr-only">
      <tr role="row" className="border-b border-border bg-background text-left shadow-xs">
        {children}
      </tr>
    </thead>
  );
}

export function DataTableHeaderCell({
  children,
  className,
  align = "left",
}: {
  children: React.ReactNode;
  className?: string;
  align?: "left" | "right" | "center";
}) {
  return (
    <th
      role="columnheader"
      scope="col"
      className={cn(
        "px-4 py-3.5 text-xs font-semibold tracking-wide whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
        align === "right" && "text-right tabular-nums",
        align === "center" && "text-center",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function DataTableBody({ children }: { children: React.ReactNode }) {
  const labels = useContext(ColumnLabels);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [printing, setPrinting] = useState(false);
  const rows = Array.isArray(children) ? children : Children.toArray(children);
  const hasMore = rows.length > limit;

  useEffect(() => {
    if (!hasMore) return;
    // Printed reports must not silently omit rows below "Load more".
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, [hasMore]);

  return (
    <>
      <tbody role="rowgroup" className="grid gap-3 md:table-row-group print:table-row-group">
        {printing ? rows : rows.slice(0, limit)}
      </tbody>
      {rows.length > PAGE_SIZE && (
        <tfoot className="mt-3 block md:table-footer-group print:hidden">
          <tr className="block md:table-row">
            <td colSpan={labels.length} className="block md:table-cell">
              <div className="flex items-center justify-between gap-3 px-1 py-3 md:border-t md:border-border md:px-5">
                <p role="status" className="text-xs text-muted-foreground tabular-nums">
                  Showing {Math.min(limit, rows.length)} of {rows.length}
                </p>
                <DataTableLoadMore
                  hasMore={hasMore}
                  onLoadMore={() => setLimit((count) => count + PAGE_SIZE)}
                />
              </div>
            </td>
          </tr>
        </tfoot>
      )}
    </>
  );
}

export function DataTableRow({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const labels = useContext(ColumnLabels);
  return (
    <tr
      role="row"
      onClick={onClick}
      className={cn(
        "grid min-w-0 gap-2.5 rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors md:table-row md:rounded-none md:border-0 md:border-b md:border-border/70 md:p-0 md:shadow-none md:last:border-b-0 md:hover:bg-muted/25 print:table-row print:break-inside-avoid print:shadow-none",
        onClick && "cursor-pointer",
        className,
      )}
    >
      {Children.map(children, (cell, index) =>
        isValidElement<{ label?: ReactNode }>(cell)
          ? cloneElement(cell, { label: cell.props.label ?? labels[index] })
          : cell,
      )}
    </tr>
  );
}

export function DataTableCell({
  children,
  label,
  className,
  align = "left",
}: {
  children: React.ReactNode;
  label?: ReactNode;
  className?: string;
  align?: "left" | "right" | "center";
}) {
  return (
    <td
      role="cell"
      className={cn(
        "flex min-w-0 items-center justify-between gap-4 text-right align-middle md:table-cell md:px-4 md:py-3.5 md:text-left md:first:pl-5 md:last:pr-5 print:table-cell print:px-3 print:py-2",
        align === "right" && "tabular-nums md:text-right",
        align === "center" && "tabular-nums md:text-center",
        label === "Actions" && "max-md:mt-1 max-md:border-t max-md:border-border/70 max-md:pt-3",
        className,
      )}
    >
      <span aria-hidden className="shrink-0 text-xs font-medium text-muted-foreground md:hidden print:hidden">
        {label}
      </span>
      <div className="min-w-0 wrap-anywhere">{children}</div>
    </td>
  );
}

type DataTablePaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  className?: string;
};

export function DataTablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  className,
}: DataTablePaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  if (total <= pageSize) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2 text-xs text-muted-foreground",
        className,
      )}
    >
      <p className="tabular-nums">
        {from}–{to} of {total}
      </p>
      <div className="flex gap-1">
        <button
          type="button"
          className="rounded-md border border-border bg-card px-2.5 py-1 font-medium text-foreground disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="rounded-md border border-border bg-card px-2.5 py-1 font-medium text-foreground disabled:opacity-40"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

type DataTableLoadMoreProps = {
  hasMore: boolean;
  loading?: boolean;
  onLoadMore: () => void;
  className?: string;
};

export function DataTableLoadMore({
  hasMore,
  loading,
  onLoadMore,
  className,
}: DataTableLoadMoreProps) {
  if (!hasMore) {
    return null;
  }

  return (
    <div className={cn("flex justify-center", className)}>
      <Button
        type="button"
        variant="outline"
        className="shadow-xs"
        disabled={loading}
        onClick={onLoadMore}
      >
        {loading ? <Loader2 className="animate-spin" /> : <ChevronDown />}
        {loading ? "Loading…" : "Load more"}
      </Button>
    </div>
  );
}