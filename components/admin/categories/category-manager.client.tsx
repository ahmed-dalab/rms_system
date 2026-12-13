"use client";

import { Layers, Plus } from "lucide-react";
import { useState } from "react";

import { ManagerRhfForm } from "@/components/admin/manager-rhf-form";
import { ManagerList, RowActions, StatusPill } from "@/components/admin/manager-list";
import {
  CheckboxField,
  TextAreaField,
  TextField,
} from "@/components/forms/rhf-fields";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Button } from "@/components/ui/button";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/server/actions/category.actions";
import type { CategoryRecord } from "@/types/category";
import {
  categoryFormSchema,
  type CategoryFormInput,
} from "@/validations/category.schema";

export function CategoryManager({ categories }: { categories: CategoryRecord[] }) {
  const [editor, setEditor] = useState<CategoryRecord | "new" | null>(null);
  const current = editor === "new" ? null : editor;

  return (
    <>
      <ManagerList
        records={categories}
        columns={[
          { label: "Name" },
          { label: "Slug" },
          { label: "Order", align: "right" },
          { label: "Status" },
          { label: "Actions", align: "right" },
        ]}
        summary={`${categories.length} categor${categories.length === 1 ? "y" : "ies"}`}
        searchLabel="Search categories"
        searchText={({ name, slug, description }) => `${name} ${slug} ${description ?? ""}`}
        actions={
          <Button type="button" onClick={() => setEditor("new")}>
            <Plus /> Add category
          </Button>
        }
        empty={{
          icon: Layers,
          title: "No categories yet",
          description: "Organize your menu into sections like Appetizers, Mains, and Drinks.",
        }}
      >
        {(category) => (
          <DataTableRow>
            <DataTableCell>
              <p className="font-semibold">{category.name}</p>
              {category.description ? (
                <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-muted-foreground">
                  {category.description}
                </p>
              ) : null}
            </DataTableCell>
            <DataTableCell className="text-muted-foreground">{category.slug}</DataTableCell>
            <DataTableCell align="right">{category.sortOrder}</DataTableCell>
            <DataTableCell>
              <StatusPill active={category.isActive}>
                {category.isActive ? "Active" : "Hidden"}
              </StatusPill>
            </DataTableCell>
            <DataTableCell align="right">
              <RowActions
                itemName={category.name}
                id={category.id}
                onEdit={() => setEditor(category)}
                action={deleteCategoryAction}
              />
            </DataTableCell>
          </DataTableRow>
        )}
      </ManagerList>

      {editor ? (
        <ManagerRhfForm<CategoryFormInput>
          title={current ? "Edit category" : "Add category"}
          description="Lower display numbers appear first on the menu."
          id={current?.id}
          action={current ? updateCategoryAction : createCategoryAction}
          schema={categoryFormSchema}
          defaultValues={{
            name: current?.name ?? "",
            description: current?.description ?? "",
            sortOrder: current?.sortOrder ?? 0,
            isActive: current?.isActive ?? true,
          }}
          onClose={() => setEditor(null)}
          submitLabel={current ? "Save changes" : "Create category"}
        >
          <TextField<CategoryFormInput>
            name="name"
            label="Name"
            placeholder="e.g. Appetizers"
            autoFocus
          />
          <TextAreaField<CategoryFormInput>
            name="description"
            label="Description"
            placeholder="What belongs in this section?"
            maxLength={500}
            rows={3}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField<CategoryFormInput>
              name="sortOrder"
              label="Display order"
              type="number"
              description="Whole number from 0 to 9,999."
            />
            <CheckboxField<CategoryFormInput> name="isActive" label="Visible on menu" />
          </div>
        </ManagerRhfForm>
      ) : null}
    </>
  );
}