"use client";

import { CheckCircle2, Loader2, Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import { AppSelect } from "@/components/forms/app-select";
import { OrderReceiptDialog } from "@/components/orders/order-receipt-dialog.client";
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

type CustomerOption = { id: string; name: string };

type OrderDetailActionsProps = {
  orderId: string;
  status: OrderStatus;
  orderCustomerId?: string | null;
  customers?: CustomerOption[];
  className?: string;
  layout?: "stack" | "inline";
};

export function OrderDetailActions({
  orderId,
  status,
  orderCustomerId = null,
  customers = [],
  className,
  layout = "stack",
}: OrderDetailActionsProps) {
  const router = useRouter();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "account">("cash");
  const [customerId, setCustomerId] = useState(orderCustomerId ?? "");
  const [receiptOrderId, setReceiptOrderId] = useState<string | null>(null);
  const [statusState, statusAction, statusPending] = useActionState(
    updateOrderStatusAction,
    initialState,
  );
  const [cancelState, cancelAction, cancelPending] = useActionState(
    cancelOrderAction,
    initialState,
  );

  const nextStatus = NEXT_ORDER_STATUS[status];
  const completing = nextStatus === "paid";
  const message = statusState.message || cancelState.message;
  const messageOk = statusState.ok || cancelState.ok;
  const pending = statusPending || cancelPending;
  const accountNeedsCustomer =
    completing && paymentMethod === "account" && !customerId.trim();

  useEffect(() => {
    if (statusState.ok || cancelState.ok) {
      router.refresh();
    }
  }, [statusState.ok, cancelState.ok, router]);

  useEffect(() => {
    if (statusState.ok && nextStatus === "paid") {
      setReceiptOrderId(orderId);
    }
  }, [statusState.ok, nextStatus, orderId]);

  return (
    <div className={cn("space-y-2", className)}>
      {nextStatus ? (
        <form action={statusAction} className="space-y-3">
          <input type="hidden" name="id" value={orderId} />
          <input type="hidden" name="status" value={nextStatus} />
          {completing ? (
            <>
              <input type="hidden" name="paymentMethod" value={paymentMethod} />
              <input type="hidden" name="customerId" value={customerId} />
              <fieldset className="space-y-2 rounded-lg border border-border p-3">
                <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Payment
                </legend>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="paymentMethodUi"
                    checked={paymentMethod === "cash"}
                    onChange={() => setPaymentMethod("cash")}
                    disabled={pending}
                  />
                  Cash
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="paymentMethodUi"
                    checked={paymentMethod === "account"}
                    onChange={() => setPaymentMethod("account")}
                    disabled={pending}
                  />
                  Customer account
                </label>
                {paymentMethod === "account" ? (
                  customers.length ? (
                    <AppSelect
                      inputId="order-complete-customer"
                      options={customers.map((customer) => ({
                        value: customer.id,
                        label: customer.name,
                      }))}
                      value={customerId || null}
                      onChange={setCustomerId}
                      disabled={pending}
                      placeholder="Select customer"
                      aria-label="Customer for account sale"
                    />
                  ) : (
                    <p className="text-xs text-destructive">
                      Add a customer in admin before completing on account.
                    </p>
                  )
                ) : null}
              </fieldset>
            </>
          ) : null}
          <Button
            type="submit"
            size="lg"
            className="min-h-12 w-full text-base"
            disabled={pending || accountNeedsCustomer}
          >
            {statusPending ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <CheckCircle2 className="size-5" />
            )}
            {NEXT_ORDER_ACTION_LABEL[status]}
          </Button>
        </form>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="min-h-12 w-full"
          onClick={() => setReceiptOrderId(orderId)}
        >
          <Printer className="size-5" />
          Print receipt
        </Button>
      )}

      <Button
        type="button"
        variant="outline"
        size={layout === "inline" ? "lg" : "default"}
        className={cn(
          "min-h-12 w-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive",
          layout === "inline" && "w-full",
        )}
        disabled={pending || !nextStatus}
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

      <OrderReceiptDialog orderId={receiptOrderId} onClose={() => setReceiptOrderId(null)} />
    </div>
  );
}