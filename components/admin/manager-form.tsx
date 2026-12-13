import { CircleAlert, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

import {
  useManagerAction,
  type ManagerAction,
  type ManagerResult,
} from "@/components/admin/use-manager-action";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

type ManagerFormProps = {
  title: string;
  description: string;
  submitLabel: string;
  action: ManagerAction;
  id?: string;
  onClose: () => void;
  onSuccess?: (result: ManagerResult) => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

export function ManagerForm({
  title,
  description,
  submitLabel,
  action,
  id,
  onClose,
  onSuccess,
  disabled,
  className,
  children,
}: ManagerFormProps) {
  const { pending, error, submit, clearError } = useManagerAction(action, (result) => {
    onSuccess?.(result);
    onClose();
  });

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      description={description}
      className={className}
      pending={pending}
    >
      <form
        className="space-y-5"
        onChange={clearError}
        onSubmit={(event) => {
          // Keep the draft intact when the server rejects a submission.
          event.preventDefault();
          if (!disabled) submit(new FormData(event.currentTarget));
        }}
      >
        {id && <input type="hidden" name="id" value={id} />}
        <fieldset disabled={pending} inert={pending} className="min-w-0 space-y-4">
          {children}
        </fieldset>
        {error && (
          <p role="alert" className="flex gap-2 rounded-xl bg-destructive/5 p-3 text-sm text-destructive">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
          <Button type="button" variant="outline" disabled={pending} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending || disabled}>
            {pending ? <><Loader2 className="animate-spin" /> Saving…</> : submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function VisibilityField({
  name,
  label,
  checked,
}: {
  name: string;
  label: string;
  checked: boolean;
}) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-2.5 self-end rounded-lg bg-muted/45 px-3 text-sm font-medium">
      <input type="checkbox" name={name} defaultChecked={checked} className="size-4 shrink-0 accent-primary" />
      {label}
    </label>
  );
}

export function DisplayOrderField({ value }: { value?: number }) {
  return (
    <FormField label="Display order" htmlFor="sortOrder" invalidMessage="Use a whole number from 0 to 9,999.">
      <Input id="sortOrder" name="sortOrder" type="number" min={0} max={9999} defaultValue={value ?? 0} />
    </FormField>
  );
}
