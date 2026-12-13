"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Resolver,
} from "react-hook-form";
import type { z } from "zod";

import {
  type ManagerAction,
  type ManagerResult,
} from "@/components/admin/use-manager-action";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { toFormData } from "@/lib/forms/to-form-data";

type ManagerRhfFormProps<T extends FieldValues> = {
  title: string;
  description: string;
  submitLabel: string;
  schema: z.ZodTypeAny;
  defaultValues: DefaultValues<T>;
  action: ManagerAction;
  id?: string;
  onClose: () => void;
  onSuccess?: (result: ManagerResult) => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function ManagerRhfForm<T extends FieldValues>({
  title,
  description,
  submitLabel,
  schema,
  defaultValues,
  action,
  id,
  onClose,
  onSuccess,
  disabled,
  className,
  children,
}: ManagerRhfFormProps<T>) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState("");

  const form = useForm<T>({
    resolver: zodResolver(schema as Parameters<typeof zodResolver>[0]) as Resolver<T>,
    defaultValues,
  });

  function onSubmit(values: T) {
    if (pending || disabled) {
      return;
    }
    setServerError("");
    const payload = toFormData(values as Record<string, unknown>, id ? { id } : undefined);
    startTransition(async () => {
      let result: ManagerResult;
      try {
        result = await action({ ok: false, message: "" }, payload);
      } catch {
        setServerError("Could not reach the server. Check your connection and try again.");
        return;
      }
      if (!result.ok) {
        setServerError(result.message || "Something went wrong. Please try again.");
        return;
      }
      onSuccess?.(result);
      router.refresh();
      onClose();
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      description={description}
      className={className}
      pending={pending}
    >
      <Form {...form}>
        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
          <fieldset disabled={pending} inert={pending} className="min-w-0 space-y-4">
            {children}
          </fieldset>
          {serverError ? (
            <p
              role="alert"
              className="flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive"
            >
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
              {serverError}
            </p>
          ) : null}
          <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
            <Button type="button" variant="outline" disabled={pending} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending || disabled}>
              {pending ? (
                <>
                  <Loader2 className="animate-spin" /> Saving…
                </>
              ) : (
                submitLabel
              )}
            </Button>
          </div>
        </form>
      </Form>
    </Modal>
  );
}