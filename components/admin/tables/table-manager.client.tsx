"use client";

import { Armchair, Plus } from "lucide-react";
import { useState } from "react";

import { ManagerRhfForm } from "@/components/admin/manager-rhf-form";
import { ManagerList, RowActions, StatusPill } from "@/components/admin/manager-list";
import { CheckboxField, TextField } from "@/components/forms/rhf-fields";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Button } from "@/components/ui/button";
import {
  createTableAction,
  deleteTableAction,
  updateTableAction,
} from "@/server/actions/table.actions";
import type { TableRecord } from "@/types/table";
import { tableFormSchema, type TableFormValues } from "@/validations/table.schema";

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

      {editor ? (
        <ManagerRhfForm<TableFormValues>
          title={current ? "Edit table" : "Add table"}
          description="Use a unique label that waiters can recognize on the floor."
          id={current?.id}
          action={current ? updateTableAction : createTableAction}
          schema={tableFormSchema}
          defaultValues={{
            label: current?.label ?? "",
            capacity: current?.capacity ?? 4,
            isActive: current?.isActive ?? true,
          }}
          onClose={() => setEditor(null)}
          submitLabel={current ? "Save changes" : "Create table"}
        >
          <TextField<TableFormValues>
            name="label"
            label="Table label"
            placeholder="e.g. Patio 3"
            autoFocus
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField<TableFormValues> name="capacity" label="Seats" type="number" />
            <CheckboxField<TableFormValues> name="isActive" label="Active" />
          </div>
        </ManagerRhfForm>
      ) : null}
    </>
  );
}