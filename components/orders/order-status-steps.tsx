import { Check } from "lucide-react";

import { getOrderStatusMeta } from "@/components/orders/order-status";
import { ORDER_FLOW, isOrderClosed } from "@/lib/constants/order-flow";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";

function currentStepIndex(status: OrderStatus): number {
  if (status === "paid" || status === "cancelled") {
    return ORDER_FLOW.length;
  }
  return 0;
}

export function OrderStatusSteps({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    const meta = getOrderStatusMeta("cancelled");
    const Icon = meta.icon;
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium",
          meta.badgeClassName,
        )}
      >
        <Icon className="size-4 shrink-0" aria-hidden />
        This order was cancelled
      </div>
    );
  }

  const flowComplete = isOrderClosed(status);
  const activeIndex = currentStepIndex(status);

  return (
    <>
      <ol className="flex flex-col gap-0 md:hidden">
        {ORDER_FLOW.map((step, index) => {
          const done = index < activeIndex || flowComplete;
          const current = !flowComplete && index === activeIndex;
          const isLast = index === ORDER_FLOW.length - 1;
          const label = getOrderStatusMeta(step).label;

          return (
            <li key={step} className="relative flex gap-3 pb-6 last:pb-0">
              {!isLast ? (
                <span
                  className={cn(
                    "absolute left-4 top-9 h-[calc(100%-1.25rem)] w-0.5 -translate-x-1/2",
                    done ? "bg-primary" : "bg-border",
                  )}
                  aria-hidden
                />
              ) : null}
              <StepDot done={done} current={current} index={index} />
              <StepText label={label} done={done} current={current} />
            </li>
          );
        })}
      </ol>

      <ol className="hidden md:flex md:items-start md:justify-between">
        {ORDER_FLOW.map((step, index) => {
          const done = index < activeIndex || flowComplete;
          const current = !flowComplete && index === activeIndex;
          const isLast = index === ORDER_FLOW.length - 1;
          const label = getOrderStatusMeta(step).label;

          return (
            <li
              key={step}
              className={cn(
                "relative flex flex-1 flex-col items-center px-2",
                !isLast && "after:absolute after:left-1/2 after:top-4 after:h-0.5 after:w-full after:bg-border after:content-['']",
                !isLast && (done || index < activeIndex) && "after:bg-primary",
              )}
            >
              <StepDot done={done} current={current} index={index} />
              <StepText
                label={label}
                done={done}
                current={current}
                className="mt-2 text-center"
              />
            </li>
          );
        })}
      </ol>
    </>
  );
}

function StepDot({
  done,
  current,
  index,
}: {
  done: boolean;
  current: boolean;
  index: number;
}) {
  return (
    <span
      className={cn(
        "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold",
        done && "border-primary bg-primary text-primary-foreground",
        current && "border-primary bg-card text-primary ring-2 ring-primary/25",
        !done && !current && "border-border bg-card text-muted-foreground",
      )}
    >
      {done ? <Check className="size-4" /> : index + 1}
    </span>
  );
}

function StepText({
  label,
  done,
  current,
  className,
}: {
  label: string;
  done: boolean;
  current: boolean;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0 pt-1", className)}>
      <p
        className={cn(
          "text-sm",
          done || current ? "font-semibold text-foreground" : "text-muted-foreground",
        )}
      >
        {label}
      </p>
      {current ? (
        <p className="text-xs font-medium text-primary">Current</p>
      ) : done ? (
        <p className="text-xs text-muted-foreground">Done</p>
      ) : null}
    </div>
  );
}