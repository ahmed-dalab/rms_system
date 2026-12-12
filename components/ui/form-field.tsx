"use client";

import { CircleAlert } from "lucide-react";
import { cloneElement, useState, type AriaAttributes, type ReactElement } from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FormFieldProps = {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string | null;
  invalidMessage?: string;
  hint?: string;
  children: ReactElement<AriaAttributes>;
  className?: string;
};

export function FormField({
  label,
  htmlFor,
  required,
  error,
  invalidMessage,
  hint,
  children,
  className,
}: FormFieldProps) {
  const [validation, setValidation] = useState("");
  const message = error || validation;
  const helpId = `${htmlFor}-help`;

  return (
    <div
      className={cn(
        "min-w-0 space-y-2 [&>input]:shadow-xs [&>textarea]:shadow-xs",
        message && "[&>[aria-invalid=true]]:border-destructive [&>[aria-invalid=true]]:ring-destructive/25",
        className,
      )}
      onInvalidCapture={(event) => {
        const field = event.target;
        if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return;
        event.preventDefault();
        setValidation(invalidMessage || field.validationMessage);
        if (field === field.form?.querySelector("input:invalid, select:invalid, textarea:invalid")) {
          field.focus();
        }
      }}
      onChange={(event) => {
        if (!validation) return;
        const field = event.target;
        if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
          setValidation(field.validity.valid ? "" : invalidMessage || field.validationMessage);
        }
      }}
    >
      <Label className="block leading-5" htmlFor={htmlFor}>
        {label}
        {required ? (
          <span className="text-primary" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
      </Label>
      {cloneElement(children, {
        "aria-invalid": message ? true : undefined,
        "aria-describedby": message || hint ? helpId : undefined,
      })}
      {message ? (
        <p id={helpId} className="flex gap-1.5 text-xs leading-5 text-destructive" role="alert">
          <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          {message}
        </p>
      ) : hint ? (
        <p id={helpId} className="text-xs leading-5 text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}