"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

import { useManagerAction, type ManagerAction } from "@/components/admin/use-manager-action";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/ui/delete-confirm-modal";

type DeleteRowButtonProps = {
  itemName: string;
  id: string;
  action: ManagerAction;
  description?: string;
};

export function DeleteRowButton({
  itemName,
  id,
  action,
  description,
}: DeleteRowButtonProps) {
  const [open, setOpen] = useState(false);
  const { submit, error, pending, clearError } = useManagerAction(action, () => setOpen(false));

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Delete ${itemName}`}
        aria-haspopup="dialog"
        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive md:size-9"
        onClick={() => {
          clearError();
          setOpen(true);
        }}
      >
        <Trash2 />
      </Button>
      {open && (
        <DeleteConfirmModal
          open
          onClose={() => setOpen(false)}
          itemName={itemName}
          description={description}
          error={error}
          pending={pending}
          onConfirm={() => {
            const data = new FormData();
            data.set("id", id);
            submit(data);
          }}
        />
      )}
    </>
  );
}