"use client";

import { X } from "lucide-react";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  pending?: boolean;
  sheet?: boolean;
  children: ReactNode;
  className?: string;
};

export function Modal({
  open,
  onClose,
  title,
  description,
  pending = false,
  sheet = false,
  children,
  className,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-busy={pending}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card p-0 text-left text-foreground shadow-xl backdrop:bg-secondary/50 backdrop:backdrop-blur-xs",
        sheet
          ? "fixed inset-x-0 top-auto bottom-0 mx-auto my-0 max-h-[95dvh] w-full max-w-lg rounded-b-none border-b-0"
          : "app-modal w-[28rem] max-w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)]",
        className,
      )}
    >
      <div className="flex max-h-[inherit] flex-col">
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0 wrap-anywhere">
            <h2 id={titleId} className="text-lg font-semibold tracking-tight">{title}</h2>
            {description ? (
              <p id={descriptionId} className="mt-1 text-sm leading-5 text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="-mt-1 -mr-2 size-10 shrink-0 text-muted-foreground"
            onClick={onClose}
            disabled={pending}
            aria-label="Close"
          >
            <X className="size-4" />
          </Button>
        </div>
        <div className={cn("overflow-y-auto overscroll-contain", !sheet && "p-5 sm:p-6")}>{children}</div>
      </div>
    </dialog>
  );
}
