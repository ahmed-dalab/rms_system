"use client";

import { Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type DeleteConfirmModalProps = {
  open: boolean;
  onClose: () => void;
  itemName: string;
  onConfirm: () => void;
  pending?: boolean;
  error?: string;
  description?: string;
};

export function DeleteConfirmModal({
  open,
  onClose,
  itemName,
  onConfirm,
  pending,
  error,
  description = "This cannot be undone.",
}: DeleteConfirmModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      pending={pending}
      title={`Delete ${itemName}?`}
      description={description}
      className="w-[25rem]"
    >
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" onClick={onClose} disabled={pending} data-autofocus>
          Cancel
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={pending}
          onClick={onConfirm}
        >
          {pending ? <Loader2 className="animate-spin" /> : <Trash2 />}
          {pending ? "Deleting…" : "Delete"}
        </Button>
      </div>
    </Modal>
  );
}