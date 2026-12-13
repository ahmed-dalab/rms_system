import type { StylesConfig } from "react-select";

export type SelectOption = { value: string; label: string };

export const appSelectStyles: StylesConfig<SelectOption, false> = {
  control: (base, { isFocused, isDisabled }) => ({
    ...base,
    minHeight: 44,
    borderRadius: "calc(var(--radius) - 2px)",
    borderColor: isFocused ? "var(--primary)" : "var(--input)",
    boxShadow: isFocused
      ? "0 0 0 2px color-mix(in srgb, var(--primary) 25%, transparent)"
      : "none",
    backgroundColor: "var(--card)",
    opacity: isDisabled ? 0.6 : 1,
    "&:hover": { borderColor: "var(--primary)" },
  }),
  option: (base, { isSelected, isFocused }) => ({
    ...base,
    cursor: "pointer",
    backgroundColor: isSelected
      ? "var(--primary)"
      : isFocused
        ? "var(--accent)"
        : "var(--card)",
    color: isSelected ? "var(--primary-foreground)" : "var(--foreground)",
  }),
  menu: (base) => ({
    ...base,
    zIndex: 50,
    borderRadius: "var(--radius)",
    overflow: "hidden",
  }),
  placeholder: (base) => ({
    ...base,
    color: "var(--muted-foreground)",
  }),
  singleValue: (base) => ({
    ...base,
    color: "var(--foreground)",
  }),
};