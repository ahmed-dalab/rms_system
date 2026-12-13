import { Pencil, Search, SearchX, X, type LucideIcon } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";

import { DeleteRowButton } from "@/components/admin/delete-row-button";
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableHeaderCell,
} from "@/components/layout/data-table";
import { EmptyState } from "@/components/layout/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ManagerListProps<T> = {
  records: T[];
  columns: { label: string; align?: "right" }[];
  summary: string;
  actions: ReactNode;
  empty: { title: string; description: string; icon: LucideIcon };
  searchLabel: string;
  searchText: (record: T) => string;
  children: (record: T) => ReactNode;
};

export function ManagerList<T extends { id: string }>({
  records,
  columns,
  summary,
  actions,
  empty,
  searchLabel,
  searchText,
  children,
}: ManagerListProps<T>) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = query
    ? records.filter((record) => searchText(record).toLowerCase().includes(query))
    : records;

  if (!records.length) {
    return (
      <EmptyState
        {...empty}
        action={<div className="flex flex-wrap justify-center gap-2">{actions}</div>}
      />
    );
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {(records.length > 6 || search) && (
          <div className="relative w-full md:w-56 xl:w-72">
            <Search aria-hidden className="absolute top-3 left-3.5 size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={searchLabel}
              aria-label={searchLabel}
              className="rounded-xl bg-card px-10 shadow-xs"
            />
            {search && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute top-1 right-1 size-8 text-muted-foreground"
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                <X />
              </Button>
            )}
          </div>
        )}
        <p role="status" className="mr-auto text-sm font-medium text-muted-foreground tabular-nums">
          {query ? `${matches.length} of ${records.length} shown` : summary}
        </p>
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </div>
      {matches.length ? (
        <DataTable>
          <DataTableHead>
            {columns.map(({ label, align }) => (
              <DataTableHeaderCell key={label} align={align}>
                {label}
              </DataTableHeaderCell>
            ))}
          </DataTableHead>
          <DataTableBody key={query}>
            {matches.map((record) => (
              <ManagerRow key={record.id} record={record} renderRow={children} />
            ))}
          </DataTableBody>
        </DataTable>
      ) : (
        <EmptyState
          icon={SearchX}
          title="No matches found"
          description="Try another search or clear it to see the full list."
          action={<Button variant="outline" onClick={() => setSearch("")}>Clear search</Button>}
        />
      )}
    </div>
  );
}

// Render cells only after the table has selected the visible rows.
function ManagerRow<T>({ record, renderRow }: { record: T; renderRow: (record: T) => ReactNode }) {
  return renderRow(record);
}

export function StatusPill({ active, children }: { active: boolean; children: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        active ? "bg-success-muted text-success-muted-foreground" : "bg-muted text-muted-foreground",
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function RowActions({
  onEdit,
  ...deletion
}: ComponentProps<typeof DeleteRowButton> & { onEdit: () => void }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-10 text-muted-foreground md:h-9"
        aria-label={`Edit ${deletion.itemName}`}
        onClick={onEdit}
      >
        <Pencil />
        Edit
      </Button>
      <DeleteRowButton {...deletion} />
    </div>
  );
}
