"use client";

import { Plus, Utensils } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CategorySelect } from "@/components/admin/category-select";
import { DisplayOrderField, ManagerForm, VisibilityField } from "@/components/admin/manager-form";
import { ManagerList, RowActions, StatusPill } from "@/components/admin/manager-list";
import { MenuItemImageField } from "@/components/admin/menu/menu-item-image-field.client";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatMoney } from "@/lib/format/currency";
import {
  createMenuItemAction,
  deleteMenuItemAction,
  updateMenuItemAction,
} from "@/server/actions/menu-item.actions";
import type { CategoryRecord } from "@/types/category";
import type { MenuItemRecord } from "@/types/menu-item";

type MenuItemManagerProps = {
  items: MenuItemRecord[];
  categories: CategoryRecord[];
};

export function MenuItemManager({ items, categories }: MenuItemManagerProps) {
  const [editor, setEditor] = useState<MenuItemRecord | "new" | null>(null);
  const canCreate = categories.some((category) => category.isActive);

  return (
    <>
      <ManagerList
        records={items}
        columns={[
          { label: "Item" },
          { label: "Category" },
          { label: "Price", align: "right" },
          { label: "Status" },
          { label: "Actions", align: "right" },
        ]}
        summary={`${items.length} menu item${items.length === 1 ? "" : "s"}`}
        searchLabel="Search items or categories"
        searchText={({ name, description, categoryName }) => `${name} ${categoryName} ${description ?? ""}`}
        actions={
          canCreate ? (
            <Button type="button" onClick={() => setEditor("new")}>
              <Plus /> Add item
            </Button>
          ) : (
            <Button asChild>
              <Link href="/admin/categories">Set up categories</Link>
            </Button>
          )
        }
        empty={{
          icon: Utensils,
          title: canCreate ? "No menu items yet" : "Set up a category first",
          description: canCreate
            ? "Add your first dish with a price and a category."
            : "Create or activate a category before adding menu items.",
        }}
      >
        {(item) => (
          <DataTableRow>
            <DataTableCell>
              <div className="flex max-w-sm items-center gap-3 text-left">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- signed menu photo URLs
                  <img
                    src={item.imageUrl}
                    alt=""
                    loading="lazy"
                    className="size-12 shrink-0 rounded-xl border border-border object-cover"
                  />
                ) : (
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <Utensils aria-hidden className="size-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-semibold">{item.name}</p>
                  {item.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{item.description}</p>
                  )}
                </div>
              </div>
            </DataTableCell>
            <DataTableCell className="text-muted-foreground">{item.categoryName}</DataTableCell>
            <DataTableCell align="right" className="font-semibold">{formatMoney(item.price)}</DataTableCell>
            <DataTableCell>
              <StatusPill active={item.isAvailable}>
                {item.isAvailable ? "Available" : "Unavailable"}
              </StatusPill>
            </DataTableCell>
            <DataTableCell align="right">
              <RowActions
                itemName={item.name}
                id={item.id}
                onEdit={() => setEditor(item)}
                action={deleteMenuItemAction}
              />
            </DataTableCell>
          </DataTableRow>
        )}
      </ManagerList>
      {editor && (
        <MenuItemEditor
          item={editor === "new" ? null : editor}
          categories={categories}
          onClose={() => setEditor(null)}
        />
      )}
    </>
  );
}

function MenuItemEditor({
  item,
  categories,
  onClose,
}: {
  item: MenuItemRecord | null;
  categories: CategoryRecord[];
  onClose: () => void;
}) {
  const [categoryId, setCategoryId] = useState(
    item?.categoryId ?? categories.find((category) => category.isActive)?.id ?? null,
  );
  const hasCategory = categories.some((category) => category.id === categoryId);
  const [uploading, setUploading] = useState(false);

  return (
    <ManagerForm
      title={item ? "Edit menu item" : "Add menu item"}
      description="Set the price and choose where this item appears on the menu."
      className="w-[34rem]"
      id={item?.id}
      action={item ? updateMenuItemAction : createMenuItemAction}
      onClose={onClose}
      disabled={!hasCategory || uploading}
      submitLabel={item ? "Save changes" : "Create item"}
    >
      <FormField
        label="Name"
        htmlFor="menu-name"
        required
        invalidMessage="Enter an item name with at least two characters."
      >
        <Input
          id="menu-name"
          name="name"
          defaultValue={item?.name}
          placeholder="e.g. Grilled salmon"
          pattern=".*\S.*\S.*"
          required
          data-autofocus
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Price ($)"
          htmlFor="menu-price"
          required
          invalidMessage="Enter $0–$999,999 with up to two decimal places."
        >
          <Input
            id="menu-price"
            name="price"
            type="number"
            inputMode="decimal"
            min={0}
            max={999999}
            step={0.01}
            defaultValue={item?.price}
            placeholder="0.00"
            required
          />
        </FormField>
        <FormField
          label="Category"
          htmlFor="menu-category"
          required
          error={hasCategory ? null : "Choose an active category."}
        >
          <CategorySelect
            inputId="menu-category"
            categories={categories}
            value={categoryId}
            onChange={setCategoryId}
          />
        </FormField>
      </div>
      <FormField label="Description" htmlFor="menu-description">
        <Textarea
          id="menu-description"
          name="description"
          defaultValue={item?.description ?? ""}
          placeholder="Add a short description or list key ingredients"
          maxLength={500}
          rows={2}
        />
      </FormField>
      <MenuItemImageField
        idPrefix="menu"
        onUploadingChange={setUploading}
        defaultStorageKey={item?.imageStorageKey ?? null}
        defaultPreviewUrl={item?.imageUrl}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <DisplayOrderField value={item?.sortOrder} />
        <VisibilityField name="isAvailable" label="Available to order" checked={item?.isAvailable ?? true} />
      </div>
    </ManagerForm>
  );
}
