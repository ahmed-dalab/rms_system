"use client";

import { ArrowUpRight, LoaderCircle, Percent, Save, Tag } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";

import { OrderTotalsSummary } from "@/components/orders/order-totals-summary";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { parseVatPercent } from "@/lib/constants/tax";
import { saveSettingsAction } from "@/server/actions/settings.actions";
import type { RestaurantSettings } from "@/types/settings";
import type { TableRecord } from "@/types/table";

type SettingsFormProps = {
  settings: RestaurantSettings;
  tables: Pick<TableRecord, "id" | "label">[];
};

export function SettingsForm({ settings, tables }: SettingsFormProps) {
  const savedRate = String(settings.vatBps / 100);
  const savedTable = tables.find((t) => t.id === settings.defaultWaiterTableId)?.id ?? "";
  const [rate, setRate] = useState(savedRate);
  const [tableId, setTableId] = useState(savedTable);
  const [showResult, setShowResult] = useState(false);
  const [result, action, pending] = useActionState(saveSettingsAction, { ok: false, message: "" });
  const vatBps = parseVatPercent(rate);
  const changed = vatBps !== settings.vatBps || tableId !== savedTable;
  const feedback = showResult && !pending ? result : null;

  return (
    <form
      action={action}
      onChange={() => setShowResult(false)}
      onSubmit={() => setShowResult(true)}
      className="max-w-4xl space-y-5"
      aria-busy={pending}
    >
      <section className="surface space-y-5 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
            <Percent className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="surface-title">Value added tax</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              VAT is added to new orders. Open and completed orders keep their original rate.
            </p>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-8">
          <FormField
            htmlFor="vatPercent"
            label="VAT rate (%)"
            required
            hint="Enter 0 to turn off VAT."
            error={vatBps === null ? "Enter 0 to 100 with up to two decimal places." :
              feedback?.field === "vatPercent" ? feedback.message : null}
          >
            <Input
              type="number" inputMode="decimal" min="0" max="100" step="0.01" required
              id="vatPercent" name="vatPercent" className="h-11 tabular-nums"
              value={rate} onChange={(event) => setRate(event.target.value)} disabled={pending}
            />
          </FormField>
          <div className="rounded-xl bg-muted/60 p-4" aria-live="polite">
            <h3 className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Example order</h3>
            {vatBps === null
              ? <p className="text-sm text-muted-foreground">Enter a valid rate to preview the total.</p>
              : <OrderTotalsSummary subtotal={100} vatBps={vatBps} />}
          </div>
        </div>
      </section>

      <section className="surface space-y-5 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
            <Tag className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="surface-title">Waiter portal</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The menu opens with this label selected. Waiters can switch before sending an order.
            </p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-8">
          <FormField
            htmlFor="defaultWaiterTableId"
            label="Default table"
            hint={tables.length ? "If unavailable, the first active table is selected." : "Add an active table to start taking orders."}
            error={feedback?.field === "defaultWaiterTableId" ? feedback.message : null}
          >
            <select
              id="defaultWaiterTableId" name="defaultWaiterTableId"
              className="h-11 w-full rounded-md border border-input bg-card px-3 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              value={tableId} onChange={(event) => setTableId(event.target.value)} disabled={pending}
            >
              <option value="">Automatic{tables.length ? ` · ${tables[0].label}` : ""}</option>
              {tables.map((table) => <option key={table.id} value={table.id}>{table.label}</option>)}
            </select>
          </FormField>
          <Link href="/admin/tables" className="inline-flex min-h-11 items-center gap-1 self-center justify-self-start text-sm font-medium text-primary hover:underline">
            Manage tables <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {feedback && !feedback.field && (
          <ActionMessage className="mr-auto" size="sm" ok={feedback.ok} message={feedback.message} />
        )}
        {changed && (
          <Button type="button" variant="ghost" disabled={pending} onClick={() => {
            setRate(savedRate);
            setTableId(savedTable);
            setShowResult(false);
          }}>
            Discard
          </Button>
        )}
        <Button type="submit" disabled={pending || !changed || vatBps === null}>
          {pending ? <LoaderCircle className="animate-spin" /> : <Save />}
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
