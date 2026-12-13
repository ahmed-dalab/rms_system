"use client";

import type { AriaAttributes } from "react";
import { AppSelect } from "@/components/forms/app-select";

import type { CategoryRecord } from "@/types/category";

type CategorySelectProps = Pick<AriaAttributes, "aria-invalid" | "aria-describedby"> & {
  categories: CategoryRecord[];
  value: string | null;
  onChange: (categoryId: string) => void;
  inputId: string;
  disabled?: boolean;
  placeholder?: string;
};

export function CategorySelect({
  categories,
  value,
  onChange,
  inputId,
  disabled,
  placeholder = "Select category",
  ...aria
}: CategorySelectProps) {
  const options = categories
    .filter((c) => c.isActive)
    .map((c) => ({ value: c.id, label: c.name }));

  return (
    <AppSelect
      {...aria}
      inputId={inputId}
      name="categoryId"
      options={options}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
    />
  );
}