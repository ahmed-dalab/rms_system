"use client";

import type { AriaAttributes } from "react";
import Select, { type StylesConfig } from "react-select";

import type { CategoryRecord } from "@/types/category";

type CategoryOption = { value: string; label: string };

const selectStyles: StylesConfig<CategoryOption, false> = {
  control: (base, { isFocused }) => ({
    ...base,
    minHeight: 40,
    borderRadius: "calc(var(--radius) - 2px)",
    borderColor: isFocused ? "var(--primary)" : "var(--input)",
    boxShadow: isFocused ? "0 0 0 2px color-mix(in srgb, var(--primary) 25%, transparent)" : "none",
    backgroundColor: "var(--card)",
    "&:hover": { borderColor: "var(--primary)" },
  }),
  option: (base, { isSelected, isFocused }) => ({
    ...base,
    cursor: "pointer",
    backgroundColor: isSelected ? "var(--primary)" : isFocused ? "var(--accent)" : "var(--card)",
    color: isSelected ? "var(--primary-foreground)" : "var(--foreground)",
  }),
  menu: (base) => ({ ...base, zIndex: 50, borderRadius: "var(--radius)", overflow: "hidden" }),
};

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
  const options: CategoryOption[] = categories
    .filter((c) => c.isActive)
    .map((c) => ({ value: c.id, label: c.name }));

  const current = categories.find((category) => category.id === value);
  const selected = current
    ? { value: current.id, label: current.name + (current.isActive ? "" : " (hidden)") }
    : null;

  return (
    <>
      <Select<CategoryOption, false>
        {...aria}
        className="md:text-sm"
        inputId={inputId}
        instanceId={inputId}
        options={options}
        value={selected}
        onChange={(option) => {
          if (option) {
            onChange(option.value);
          }
        }}
        isDisabled={disabled || options.length === 0}
        placeholder={placeholder}
        styles={selectStyles}
        menuPlacement="auto"
        maxMenuHeight={180}
        minMenuHeight={100}
      />
      <input type="hidden" name="categoryId" value={selected?.value ?? ""} readOnly />
    </>
  );
}