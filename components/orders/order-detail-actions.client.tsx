"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  NEXT_ORDER_ACTION_LABEL,
  NEXT_ORDER_STATUS,
} from "@/lib/constants/order-flow";
import { cn } from "@/lib/utils";
import {
  cancelOrderAction,
  updateOrderStatusAction,
  type OrderActionState,
} from "@/server/actions/order.actions";
import type { OrderStatus } from "@/types/order";

const initialState: OrderActionState = { ok: false, message: "" };

type OrderDetailActionsProps = {
  orderId: string;
  status: OrderStatus;
  className?: string;
  layout?: "stack" | "inline";
};

export function OrderDetailActions({
  orderId,
  status,
  className,
  layout = "stack",
}: OrderDetailActionsProps) {
  const router = useRouter();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [statusState, statusAction, statusPending] = useActionState(
    updateOrderStatusAction,
    initialState,
  );
  const [cancelState, cancelAction, cancelPending] = useActionState(
    cancelOrderAction,
    initialState,
  );

  const nextStatus = NEXT_ORDER_STATUS[status];
  const message = statusState.message || cancelState.message;
  const messageOk = statusState.ok || cancelState.ok;
  const pending = statusPending || cancelPending;

  useEffect(() => {
    if (statusState.ok || cancelState.ok) {
      router.refresh();
    }
  }, [statusState.ok, cancelState.ok, router]);

  return (
    <div className={cn("space-y-2", className)}>
      {nextStatus ? (
        <form action={statusAction}>
          <input type="hidden" name="id" value={orderId} />
          <input type="hidden" name="status" value={nextStatus} />
          <Button
            type="submit"
            size="lg"
            className="min-h-12 w-full text-base"
            disabled={pending}
          >
            {statusPending ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <CheckCircle2 className="size-5" />
            )}
            {NEXT_ORDER_ACTION_LABEL[status]}
          </Button>
        </form>
      ) : null}

      <Button
        type="button"
        variant="outline"
        size={layout === "inline" ? "lg" : "default"}
        className={cn(
          "min-h-12 w-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive",
          layout === "inline" && "w-full",
        )}
        disabled={pending}
        onClick={() => setCancelOpen(true)}
      >
        Cancel order
      </Button>

      {message ? (
        <ActionMessage message={message} ok={messageOk} className="text-center" />
      ) : null}

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this order?"
        description="This cannot be undone. The table will be free for new orders."
      >
        <form
          action={cancelAction}
          className="space-y-4"
          onSubmit={() => setCancelOpen(false)}
        >
          <input type="hidden" name="id" value={orderId} />
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button
              type="submit"
              variant="destructive"
              className="min-h-12 flex-1"
              disabled={cancelPending}
            >
              {cancelPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                "Yes, cancel order"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-12 flex-1"
              onClick={() => setCancelOpen(false)}
            >
              Keep order
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}