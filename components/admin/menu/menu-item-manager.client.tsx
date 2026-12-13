"use client";

import { Plus, Utensils } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";

import { ManagerRhfForm } from "@/components/admin/manager-rhf-form";
import { ManagerList, RowActions, StatusPill } from "@/components/admin/manager-list";
import { MenuItemImageField } from "@/components/admin/menu/menu-item-image-field.client";
import {
  AppSelectField,
  CheckboxField,
  TextAreaField,
  TextField,
} from "@/components/forms/rhf-fields";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { formatMoney } from "@/lib/format/currency";
import {
  createMenuItemAction,
  deleteMenuItemAction,
  updateMenuItemAction,
} from "@/server/actions/menu-item.actions";
import type { CategoryRecord } from "@/types/category";
import type { MenuItemRecord } from "@/types/menu-item";
import {
  menuItemFormSchema,
  type MenuItemFormInput,
} from "@/validations/menu-item.schema";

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
                  {item.description ? (
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{item.description}</p>
                  ) : null}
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
      {editor ? (
        <MenuItemEditor
          item={editor === "new" ? null : editor}
          categories={categories}
          onClose={() => setEditor(null)}
        />
      ) : null}
    </>
  );
}

function MenuItemImageFormField({
  idPrefix,
  defaultPreviewUrl,
  onUploadingChange,
}: {
  idPrefix: string;
  defaultPreviewUrl?: string | null;
  onUploadingChange: (uploading: boolean) => void;
}) {
  const form = useFormContext<MenuItemFormInput>();
  return (
    <FormField
      control={form.control}
      name="imageUrl"
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <MenuItemImageField
              idPrefix={idPrefix}
              value={field.value ?? ""}
              onChange={field.onChange}
              defaultPreviewUrl={defaultPreviewUrl}
              onUploadingChange={onUploadingChange}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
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
  const defaultCategoryId =
    item?.categoryId ?? categories.find((category) => category.isActive)?.id ?? "";
  const categoryOptions = useMemo(
    () =>
      categories
        .filter((c) => c.isActive)
        .map((c) => ({ value: c.id, label: c.name })),
    [categories],
  );
  const [uploading, setUploading] = useState(false);

  return (
    <ManagerRhfForm<MenuItemFormInput>
      title={item ? "Edit menu item" : "Add menu item"}
      description="Set the price and choose where this item appears on the menu."
      className="w-[34rem]"
      id={item?.id}
      action={item ? updateMenuItemAction : createMenuItemAction}
      schema={menuItemFormSchema}
      defaultValues={{
        name: item?.name ?? "",
        description: item?.description ?? "",
        price: item?.price ?? 0,
        categoryId: defaultCategoryId,
        sortOrder: item?.sortOrder ?? 0,
        isAvailable: item?.isAvailable ?? true,
        imageUrl: item?.imageStorageKey ?? item?.imageUrl ?? "",
      }}
      onClose={onClose}
      disabled={uploading || !defaultCategoryId}
      submitLabel={item ? "Save changes" : "Create item"}
    >
      <TextField<MenuItemFormInput>
        name="name"
        label="Name"
        placeholder="e.g. Grilled salmon"
        autoFocus
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField<MenuItemFormInput>
          name="price"
          label="Price"
          type="number"
          placeholder="0.00"
        />
        <AppSelectField<MenuItemFormInput>
          name="categoryId"
          label="Category"
          options={categoryOptions}
          inputId="menu-category"
          placeholder="Select category"
        />
      </div>
      <TextAreaField<MenuItemFormInput>
        name="description"
        label="Description"
        placeholder="Add a short description or list key ingredients"
        maxLength={500}
        rows={2}
      />
      <MenuItemImageFormField
        idPrefix="menu"
        defaultPreviewUrl={item?.imageUrl}
        onUploadingChange={setUploading}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField<MenuItemFormInput>
          name="sortOrder"
          label="Display order"
          type="number"
          description="Whole number from 0 to 9,999."
        />
        <CheckboxField<MenuItemFormInput> name="isAvailable" label="Available to order" />
      </div>
    </ManagerRhfForm>
  );
}