"use client";

import { useQuery } from "@tanstack/react-query";
import { Loader2, Printer } from "lucide-react";

import { OrderReceiptView } from "@/components/orders/order-receipt-view";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { queryKeys } from "@/lib/query/keys";
import { getOrderReceiptAction } from "@/server/actions/order.actions";

type OrderReceiptDialogProps = {
  orderId: string | null;
  onClose: () => void;
};

export function OrderReceiptDialog({ orderId, onClose }: OrderReceiptDialogProps) {
  if (!orderId) {
    return null;
  }
  return <OrderReceiptDialogContent orderId={orderId} onClose={onClose} />;
}

function OrderReceiptDialogContent({
  orderId,
  onClose,
}: {
  orderId: string;
  onClose: () => void;
}) {
  const { data: receipt, isPending, isError } = useQuery({
    queryKey: queryKeys.orderReceipt(orderId),
    queryFn: () => getOrderReceiptAction(orderId),
  });

  return (
    <Modal
      open
      onClose={onClose}
      title="Order receipt"
      description="Print this ticket for the kitchen or guest."
      className="w-[26rem] max-w-[calc(100%-2rem)]"
    >
      {isPending ? (
        <p className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Loading receipt…
        </p>
      ) : receipt ? (
        <div className="space-y-4">
          <OrderReceiptView receipt={receipt} />
          <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row-reverse print:hidden">
            <Button type="button" className="min-h-11" onClick={() => window.print()}>
              <Printer />
              Print receipt
            </Button>
            <Button type="button" variant="outline" className="min-h-11" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {isError ? "Could not load receipt." : "Receipt unavailable."}
        </p>
      )}
    </Modal>
  );
}