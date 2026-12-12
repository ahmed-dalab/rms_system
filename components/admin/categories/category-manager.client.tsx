"use client";

import { Layers, Plus } from "lucide-react";
import { useState } from "react";

import { DisplayOrderField, ManagerForm, VisibilityField } from "@/components/admin/manager-form";
import { ManagerList, RowActions, StatusPill } from "@/components/admin/manager-list";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/server/actions/category.actions";
import type { CategoryRecord } from "@/types/category";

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
              {category.description && (
                <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-muted-foreground">
                  {category.description}
                </p>
              )}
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

      {editor && (
        <ManagerForm
          title={current ? "Edit category" : "Add category"}
          description="Lower display numbers appear first on the menu."
          id={current?.id}
          action={current ? updateCategoryAction : createCategoryAction}
          onClose={() => setEditor(null)}
          submitLabel={current ? "Save changes" : "Create category"}
        >
          <FormField
            label="Name"
            htmlFor="category-name"
            required
            invalidMessage="Use at least two characters, including a letter (A–Z) or number."
          >
            <Input
              id="category-name"
              name="name"
              defaultValue={current?.name}
              placeholder="e.g. Appetizers"
              pattern="(?=.*[a-zA-Z0-9]).*\S.*\S.*"
              required
              data-autofocus
            />
          </FormField>
          <FormField label="Description" htmlFor="category-description">
            <Textarea
              id="category-description"
              name="description"
              defaultValue={current?.description ?? ""}
              maxLength={500}
              rows={3}
              placeholder="What belongs in this section?"
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <DisplayOrderField value={current?.sortOrder} />
            <VisibilityField name="isActive" label="Visible on menu" checked={current?.isActive ?? true} />
          </div>
        </ManagerForm>
      )}
    </>
  );
}
