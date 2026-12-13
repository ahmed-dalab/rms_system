"use client";

import type { AriaAttributes } from "react";
import Select from "react-select";

import { appSelectStyles, type SelectOption } from "@/lib/react-select/styles";

export type AppSelectProps = Pick<
  AriaAttributes,
  "aria-invalid" | "aria-describedby"
> & {
  inputId: string;
  options: SelectOption[];
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  isClearable?: boolean;
  className?: string;
  name?: string;
};

export function AppSelect({
  inputId,
  options,
  value,
  onChange,
  placeholder = "Select…",
  disabled,
  isClearable = false,
  className,
  name,
  ...aria
}: AppSelectProps) {
  const selected = options.find((option) => option.value === value) ?? null;

  return (
  <>
      <Select<SelectOption, false>
        {...aria}
        className={className ?? "text-sm"}
        inputId={inputId}
        instanceId={inputId}
        name={name}
        options={options}
        value={selected}
        onChange={(option) => onChange(option?.value ?? "")}
        isDisabled={disabled || options.length === 0}
        isClearable={isClearable}
        placeholder={placeholder}
        styles={appSelectStyles}
        menuPlacement="auto"
        maxMenuHeight={220}
      />
      {name ? <input type="hidden" name={name} value={value ?? ""} readOnly /> : null}
    </>
  );
}