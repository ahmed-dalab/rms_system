"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Coins,
  LoaderCircle,
  Percent,
  ReceiptText,
  Save,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { AppSelect } from "@/components/forms/app-select";
import { OrderReceiptPreview } from "@/components/orders/order-receipt-view";
import { OrderTotalsSummary } from "@/components/orders/order-totals-summary";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SUPPORTED_CURRENCY_CODES } from "@/lib/constants/currency";
import { parseVatPercent } from "@/lib/constants/tax";
import { toFormData } from "@/lib/forms/to-form-data";
import { saveSettingsAction, type SettingsState } from "@/server/actions/settings.actions";
import type { RestaurantSettings } from "@/types/settings";
import type { TableRecord } from "@/types/table";
import {
  settingsFormSchema,
  type SettingsFormValues,
} from "@/validations/settings.schema";

type SettingsFormProps = {
  settings: RestaurantSettings;
  tables: Pick<TableRecord, "id" | "label">[];
};

const currencyOptions = SUPPORTED_CURRENCY_CODES.map((code) => ({
  value: code,
  label: code,
}));

export function SettingsForm({ settings, tables }: SettingsFormProps) {
  const router = useRouter();
  const saved: SettingsFormValues = {
    vatPercent: String(settings.vatBps / 100),
    currencyCode: settings.currencyCode,
    defaultWaiterTableId:
      tables.find((t) => t.id === settings.defaultWaiterTableId)?.id ?? "",
    receiptRestaurantName: settings.receipt.restaurantName,
    receiptAddressLine1: settings.receipt.addressLine1,
    receiptAddressLine2: settings.receipt.addressLine2,
    receiptPhone: settings.receipt.phone,
    receiptWebsite: settings.receipt.website,
    receiptFooterMessage: settings.receipt.footerMessage,
  };

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: saved,
  });

  const mutation = useMutation({
    mutationFn: async (values: SettingsFormValues) => {
      const result = await saveSettingsAction(
        { ok: false, message: "" },
        toFormData(values),
      );
      if (!result.ok) {
        const err = new Error(result.message) as Error & { field?: SettingsState["field"] };
        err.field = result.field;
        throw err;
      }
      return result;
    },
    onSuccess: () => {
      form.reset(form.getValues());
      router.refresh();
    },
  });

  const values = form.watch();
  const vatBps = parseVatPercent(values.vatPercent);
  const changed = JSON.stringify(values) !== JSON.stringify(saved);
  const fieldErrors = mutation.error as (Error & { field?: SettingsState["field"] }) | null;

  const tableOptions = [
    {
      value: "",
      label: tables.length ? `Automatic · ${tables[0].label}` : "Automatic",
    },
    ...tables.map((table) => ({ value: table.id, label: table.label })),
  ];

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
        className="max-w-4xl space-y-5"
        aria-busy={mutation.isPending}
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
              control={form.control}
              name="vatPercent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>VAT rate (%)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={100}
                      step="0.01"
                      className="h-11 tabular-nums"
                      disabled={mutation.isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Enter 0 to turn off VAT.</FormDescription>
                  <FormMessage />
                  {fieldErrors?.field === "vatPercent" ? (
                    <p className="text-sm text-destructive">{fieldErrors.message}</p>
                  ) : null}
                </FormItem>
              )}
            />
            <div className="rounded-xl bg-muted/60 p-4" aria-live="polite">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Example order
              </h3>
              {vatBps === null ? (
                <p className="text-sm text-muted-foreground">
                  Enter a valid rate to preview the total.
                </p>
              ) : (
                <OrderTotalsSummary
                  subtotal={100}
                  vatBps={vatBps}
                  currencyCode={values.currencyCode}
                />
              )}
            </div>
          </div>
        </section>

        <section className="surface space-y-5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
              <Coins className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="surface-title">Currency</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Totals, reports, and printed receipts use this code for formatting.
              </p>
            </div>
          </div>
          <FormField
            control={form.control}
            name="currencyCode"
            render={({ field }) => (
              <FormItem className="max-w-xs">
                <FormLabel>Display currency</FormLabel>
                <FormControl>
                  <AppSelect
                    inputId="currencyCode"
                    options={currencyOptions}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={mutation.isPending}
                    placeholder="Currency"
                  />
                </FormControl>
                <FormMessage />
                {fieldErrors?.field === "currencyCode" ? (
                  <p className="text-sm text-destructive">{fieldErrors.message}</p>
                ) : null}
              </FormItem>
            )}
          />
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
              control={form.control}
              name="defaultWaiterTableId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Default table</FormLabel>
                  <FormControl>
                    <AppSelect
                      inputId="defaultWaiterTableId"
                      options={tableOptions}
                      value={field.value}
                      onChange={field.onChange}
                      disabled={mutation.isPending}
                      placeholder="Automatic"
                    />
                  </FormControl>
                  <FormDescription>
                    {tables.length
                      ? "If unavailable, the first active table is selected."
                      : "Add an active table to start taking orders."}
                  </FormDescription>
                  <FormMessage />
                  {fieldErrors?.field === "defaultWaiterTableId" ? (
                    <p className="text-sm text-destructive">{fieldErrors.message}</p>
                  ) : null}
                </FormItem>
              )}
            />
            <Link
              href="/admin/tables"
              className="inline-flex min-h-11 items-center gap-1 self-center justify-self-start text-sm font-medium text-primary hover:underline"
            >
              Manage tables <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>

        <section className="surface space-y-5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
              <ReceiptText className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="surface-title">Receipt header</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Shown at the top of printed and on-screen order tickets. Leave blank to hide a line.
              </p>
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="receiptRestaurantName"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Restaurant name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Dinefine Restaurant" disabled={mutation.isPending} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="receiptAddressLine1"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address line 1</FormLabel>
                    <FormControl>
                      <Input placeholder="123 Culinary Avenue" disabled={mutation.isPending} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="receiptAddressLine2"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address line 2</FormLabel>
                    <FormControl>
                      <Input placeholder="Downtown District" disabled={mutation.isPending} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="receiptPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="(555) 123-4567" disabled={mutation.isPending} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="receiptWebsite"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <Input placeholder="www.example.com" disabled={mutation.isPending} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="receiptFooterMessage"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Footer message</FormLabel>
                    <FormControl>
                      <Input placeholder="Thank you" disabled={mutation.isPending} {...field} />
                    </FormControl>
                    <FormDescription>Closing line after the total.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground lg:sr-only">
              Preview
            </p>
            <div className="rounded-xl border border-border bg-muted/40 p-3">
              {vatBps === null ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Enter a valid VAT rate to preview tax on the sample receipt.
                </p>
              ) : (
                <OrderReceiptPreview
                  currencyCode={values.currencyCode}
                  vatBps={vatBps}
                  branding={{
                    restaurantName: values.receiptRestaurantName,
                    addressLine1: values.receiptAddressLine1,
                    addressLine2: values.receiptAddressLine2,
                    phone: values.receiptPhone,
                    website: values.receiptWebsite,
                    footerMessage: values.receiptFooterMessage,
                  }}
                />
              )}
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-end gap-3">
          {mutation.isSuccess && !fieldErrors?.field ? (
            <ActionMessage
              className="mr-auto"
              size="sm"
              ok
              message={mutation.data?.message ?? "Settings saved."}
            />
          ) : null}
          {mutation.isError && !fieldErrors?.field ? (
            <ActionMessage
              className="mr-auto"
              size="sm"
              ok={false}
              message={mutation.error.message}
            />
          ) : null}
          {changed ? (
            <Button
              type="button"
              variant="ghost"
              disabled={mutation.isPending}
              onClick={() => {
                form.reset(saved);
                mutation.reset();
              }}
            >
              Discard
            </Button>
          ) : null}
          <Button type="submit" disabled={mutation.isPending || !changed || vatBps === null}>
            {mutation.isPending ? <LoaderCircle className="animate-spin" /> : <Save />}
            {mutation.isPending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </Form>
  );
}