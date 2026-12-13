import { DEFAULT_CURRENCY_CODE, type SupportedCurrencyCode } from "@/lib/constants/currency";
import { vatLabel } from "@/lib/constants/tax";
import { formatMoneyFromCents, priceToCents, vatCentsFromSubtotal } from "@/lib/format-money";
import { cn } from "@/lib/utils";

type OrderTotalsSummaryProps = {
  subtotal: number;
  vatBps: number;
  currencyCode?: SupportedCurrencyCode;
  /** Larger total line for POS ticket footer */
  emphasis?: "default" | "pos";
  className?: string;
};

export function OrderTotalsSummary({
  subtotal,
  vatBps,
  currencyCode = DEFAULT_CURRENCY_CODE,
  emphasis = "default",
  className,
}: OrderTotalsSummaryProps) {
  const cents = priceToCents(subtotal);
  const vat = vatCentsFromSubtotal(cents, vatBps);

  return (
    <div className={cn("space-y-1 text-sm", className)}>
      <div className="flex justify-between text-muted-foreground">
        <span>Subtotal</span>
        <span className="tabular-nums">{formatMoneyFromCents(cents, currencyCode)}</span>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>VAT ({vatLabel(vatBps)})</span>
        <span className="tabular-nums">{formatMoneyFromCents(vat, currencyCode)}</span>
      </div>
      <div className="flex items-baseline justify-between border-t border-border pt-2">
        <span className="font-medium">Total</span>
        <span
          className={cn(
            "font-bold text-primary tabular-nums",
            emphasis === "pos" ? "text-2xl" : "text-xl",
          )}
        >
          {formatMoneyFromCents(cents + vat, currencyCode)}
        </span>
      </div>
    </div>
  );
}
