"use client";

import { UtensilsCrossed } from "lucide-react";

import type { SupportedCurrencyCode } from "@/lib/constants/currency";
import {
  priceToCents,
  subtotalCentsFromLines,
  totalCentsWithVat,
  vatCentsFromSubtotal,
  formatMoneyFromCents,
} from "@/lib/format-money";
import {
  formatReceiptLineLeft,
  formatReceiptLineRight,
  formatReceiptShortId,
} from "@/lib/receipt/format-lines";
import type { OrderReceiptData } from "@/server/actions/order.actions";

function ReceiptRule({ dashed = false }: { dashed?: boolean }) {
  return (
    <hr
      className={`my-2 border-0 border-t border-black ${dashed ? "border-dashed" : "border-solid"}`}
      aria-hidden
    />
  );
}

function MetaRow({ left, right }: { left: string; right: string }) {
  return (
    <div className="flex justify-between gap-2 text-[11px] uppercase tracking-wide">
      <span className="min-w-0 truncate">{left}</span>
      <span className="shrink-0 tabular-nums">{right}</span>
    </div>
  );
}

export function OrderReceiptView({ receipt }: { receipt: OrderReceiptData }) {
  const currency = receipt.currencyCode as SupportedCurrencyCode;
  const branding = receipt.branding;
  const created = new Date(receipt.createdAt);
  const name =
    branding.restaurantName.trim().toUpperCase() || "RESTAURANT";
  const vatPercent = receipt.vatBps / 100;

  const subtotalCents = subtotalCentsFromLines(
    receipt.items.map((line) => ({
      unitPriceCents: priceToCents(line.price),
      qty: line.quantity,
    })),
  );
  const vatCents = vatCentsFromSubtotal(subtotalCents, receipt.vatBps);
  const totalCents = totalCentsWithVat(subtotalCents, receipt.vatBps);

  const when = created.toLocaleString(undefined, {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <article
      id="order-receipt"
      className="thermal-receipt mx-auto w-full max-w-[20rem] bg-[#f4f4f0] p-4 font-mono text-[11px] leading-snug text-black shadow-inner print:max-w-none print:bg-white print:p-2 print:shadow-none"
    >
      <header className="text-center uppercase">
        <UtensilsCrossed className="mx-auto mb-2 size-8 stroke-[1.25]" aria-hidden />
        <p className="text-base font-bold tracking-wide">{name}</p>
        {branding.addressLine1 ? (
          <p className="mt-1 tracking-wide">{branding.addressLine1.toUpperCase()}</p>
        ) : null}
        {branding.addressLine2 ? (
          <p className="tracking-wide">{branding.addressLine2.toUpperCase()}</p>
        ) : null}
        {branding.phone ? (
          <p className="mt-1">PHONE: {branding.phone}</p>
        ) : null}
        {branding.website ? (
          <p>{branding.website.replace(/^https?:\/\//i, "").toUpperCase()}</p>
        ) : null}
      </header>

      <ReceiptRule />
      <p className="text-center text-[11px] tabular-nums uppercase">{when}</p>
      <ReceiptRule dashed />

      <div className="space-y-1">
        <MetaRow
          left={`RECEIPT: ${formatReceiptShortId(receipt.id)}`}
          right={`TABLE: ${receipt.tableLabel.replace(/^table\s+/i, "")}`}
        />
        <p className="text-[11px] uppercase tracking-wide">
          SERVER: {receipt.waiterName.toUpperCase()}
        </p>
        {receipt.customerName ? (
          <MetaRow left={`CUSTOMER: ${receipt.customerName.toUpperCase()}`} right="" />
        ) : null}
      </div>

      <ReceiptRule />

      <ul className="space-y-2">
        {receipt.items.map((line) => (
          <li key={`${line.name}-${line.price}`} className="flex justify-between gap-2">
            <span className="min-w-0 flex-1 wrap-anywhere">
              {formatReceiptLineLeft(line.name, line.quantity, line.price, currency)}
            </span>
            <span className="shrink-0 tabular-nums">
              {formatReceiptLineRight(line.quantity, line.price, currency)}
            </span>
          </li>
        ))}
      </ul>

      <ReceiptRule />

      <div className="space-y-1 text-[11px] uppercase">
        <div className="flex justify-between gap-2">
          <span>SUBTOTAL</span>
          <span className="tabular-nums">{formatMoneyFromCents(subtotalCents, currency)}</span>
        </div>
        {receipt.vatBps > 0 ? (
          <div className="flex justify-between gap-2">
            <span>VAT ({vatPercent % 1 === 0 ? vatPercent : vatPercent.toFixed(2)}%)</span>
            <span className="tabular-nums">{formatMoneyFromCents(vatCents, currency)}</span>
          </div>
        ) : null}
        <div className="flex justify-between gap-2 text-sm font-bold">
          <span>TOTAL</span>
          <span className="tabular-nums">{formatMoneyFromCents(totalCents, currency)}</span>
        </div>
      </div>

      {receipt.notes ? (
        <>
          <ReceiptRule dashed />
          <p className="text-[10px] uppercase wrap-anywhere">
            NOTE: {receipt.notes}
          </p>
        </>
      ) : null}

      <ReceiptRule dashed />
      <p className="text-center text-[10px] uppercase tracking-wide">
        {branding.footerMessage.trim() || "Thank you"}
      </p>
    </article>
  );
}

/** Sample receipt for the settings preview (no order id required). */
export function OrderReceiptPreview({
  branding,
  currencyCode,
  vatBps,
}: {
  branding: OrderReceiptData["branding"];
  currencyCode: SupportedCurrencyCode;
  vatBps: number;
}) {
  const sample: OrderReceiptData = {
    id: "preview000000000001",
    tableLabel: "12",
    customerName: null,
    waiterName: "Maria G.",
    items: [
      { name: "Caesar salad", quantity: 2, price: 12 },
      { name: "Grilled salmon", quantity: 1, price: 22 },
    ],
    subtotal: 46,
    vatBps,
    notes: null,
    createdAt: new Date().toISOString(),
    currencyCode,
    branding,
  };
  return <OrderReceiptView receipt={sample} />;
}