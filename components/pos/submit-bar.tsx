"use client";

import { Loader2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";

type SubmitBarProps = {
  canSend: boolean;
  pending: boolean;
  tableSelected: boolean;
  errorMessage?: string;
  formId?: string;
};

export function SubmitBar({
  canSend,
  pending,
  tableSelected,
  errorMessage,
  formId,
}: SubmitBarProps) {
  return (
    <div className="shrink-0 space-y-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      {!tableSelected ? (
        <p className="text-center text-sm text-destructive" role="alert">
          Select a table before sending the order.
        </p>
      ) : null}
      <Button
        type="submit"
        form={formId}
        size="lg"
        className="min-h-12 w-full text-base"
        disabled={!canSend || pending}
      >
        {pending ? (
          <>
            <Loader2 className="size-5 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            <Send className="size-5" />
            Send order
          </>
        )}
      </Button>
      {errorMessage ? (
        <p className="text-center text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}