"use client";

import { Armchair, Plus } from "lucide-react";
import { useState } from "react";

import { ManagerForm, VisibilityField } from "@/components/admin/manager-form";
import { ManagerList, RowActions, StatusPill } from "@/components/admin/manager-list";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  createTableAction,
  deleteTableAction,
  updateTableAction,
} from "@/server/actions/table.actions";
import type { TableRecord } from "@/types/table";

export function TableManager({ tables }: { tables: TableRecord[] }) {
  const [editor, setEditor] = useState<TableRecord | "new" | null>(null);
  const current = editor === "new" ? null : editor;

  return (
    <>
      <ManagerList
        records={tables}
        columns={[
          { label: "Table" },
          { label: "Seats", align: "right" },
          { label: "Status" },
          { label: "Actions", align: "right" },
        ]}
        summary={`${tables.length} table${tables.length === 1 ? "" : "s"} on the floor`}
        searchLabel="Search tables"
        searchText={(table) => table.label}
        actions={
          <Button type="button" onClick={() => setEditor("new")}>
            <Plus /> Add table
          </Button>
        }
        empty={{
          icon: Armchair,
          title: "No tables configured",
          description: "Add a dining table so waiters can assign orders to it.",
        }}
      >
        {(table) => (
          <DataTableRow>
            <DataTableCell className="font-semibold">{table.label}</DataTableCell>
            <DataTableCell align="right">{table.capacity}</DataTableCell>
            <DataTableCell>
              <StatusPill active={table.isActive}>
                {table.isActive ? "Active" : "Inactive"}
              </StatusPill>
            </DataTableCell>
            <DataTableCell align="right">
              <RowActions
                itemName={table.label}
                id={table.id}
                onEdit={() => setEditor(table)}
                action={deleteTableAction}
              />
            </DataTableCell>
          </DataTableRow>
        )}
      </ManagerList>

      {editor && (
        <ManagerForm
          title={current ? "Edit table" : "Add table"}
          description="Use a unique label that waiters can recognize on the floor."
          id={current?.id}
          action={current ? updateTableAction : createTableAction}
          onClose={() => setEditor(null)}
          submitLabel={current ? "Save changes" : "Create table"}
        >
          <FormField label="Table label" htmlFor="table-label" required invalidMessage="Enter a table label.">
            <Input
              id="table-label"
              name="label"
              placeholder="e.g. Patio 3"
              defaultValue={current?.label}
              pattern=".*\S.*"
              required
              data-autofocus
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Seats"
              htmlFor="table-capacity"
              required
              invalidMessage="Enter a whole number from 1 to 50."
            >
              <Input
                id="table-capacity"
                name="capacity"
                type="number"
                min={1}
                max={50}
                defaultValue={current?.capacity ?? 4}
                required
              />
            </FormField>
            <VisibilityField name="isActive" label="Active" checked={current?.isActive ?? true} />
          </div>
        </ManagerForm>
      )}
    </>
  );
}
