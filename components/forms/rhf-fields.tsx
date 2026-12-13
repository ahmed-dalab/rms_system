"use client";

import {
  useFormContext,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

import { AppSelect } from "@/components/forms/app-select";
import type { SelectOption } from "@/lib/react-select/styles";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function HiddenField<T extends FieldValues>({ name }: { name: FieldPath<T> }) {
  const form = useFormContext<T>();
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => <input type="hidden" {...field} />}
    />
  );
}

export function TextField<T extends FieldValues>({
  name,
  label,
  type = "text",
  placeholder,
  description,
  autoFocus,
}: {
  name: FieldPath<T>;
  label: string;
  type?: string;
  placeholder?: string;
  description?: string;
  autoFocus?: boolean;
}) {
  const form = useFormContext<T>();
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              type={type}
              placeholder={placeholder}
              autoFocus={autoFocus}
              {...field}
              value={field.value ?? ""}
            />
          </FormControl>
          {description ? <FormDescription>{description}</FormDescription> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function TextAreaField<T extends FieldValues>({
  name,
  label,
  placeholder,
  rows = 3,
  maxLength,
}: {
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}) {
  const form = useFormContext<T>();
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Textarea
              placeholder={placeholder}
              rows={rows}
              maxLength={maxLength}
              {...field}
              value={field.value ?? ""}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function CheckboxField<T extends FieldValues>({
  name,
  label,
  className,
}: {
  name: FieldPath<T>;
  label: string;
  className?: string;
}) {
  const form = useFormContext<T>();
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn("flex items-center gap-2.5 self-end rounded-lg bg-muted/45 px-3", className)}>
          <FormControl>
            <input
              type="checkbox"
              className="size-4 shrink-0 accent-primary"
              checked={Boolean(field.value)}
              onChange={(event) => field.onChange(event.target.checked)}
            />
          </FormControl>
          <FormLabel className="mt-0! font-medium leading-none">{label}</FormLabel>
        </FormItem>
      )}
    />
  );
}

export function AppSelectField<T extends FieldValues>({
  name,
  label,
  options,
  placeholder,
  description,
  isClearable,
  inputId,
}: {
  name: FieldPath<T>;
  label: string;
  options: SelectOption[];
  placeholder?: string;
  description?: string;
  isClearable?: boolean;
  inputId?: string;
}) {
  const form = useFormContext<T>();
  const id = inputId ?? String(name);
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <AppSelect
              inputId={id}
              options={options}
              value={(field.value as string) || null}
              onChange={field.onChange}
              placeholder={placeholder}
              isClearable={isClearable}
              name={String(name)}
            />
          </FormControl>
          {description ? <FormDescription>{description}</FormDescription> : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}