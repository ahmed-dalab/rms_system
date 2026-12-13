"use client";

import { Banknote, Plus, Receipt, UserRound } from "lucide-react";
import { useMemo, useState } from "react";

import {
  CustomerPageTabs,
  useCustomerPageTab,
} from "@/components/admin/customers/customer-page-tabs.client";
import {
  CustomerTransactionsList,
  enrichCustomerTransactions,
} from "@/components/admin/customers/customer-transactions-list.client";
import { ManagerRhfForm } from "@/components/admin/manager-rhf-form";
import { ManagerList } from "@/components/admin/manager-list";
import { AppSelectField, HiddenField, TextField } from "@/components/forms/rhf-fields";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { useMoneyFormatters } from "@/components/layout/currency-provider";
import { Button } from "@/components/ui/button";
import {
  createCustomerAction,
  recordCustomerChargeAction,
  recordCustomerPaymentAction,
  updateCustomerAction,
} from "@/server/actions/customer.actions";
import type { CustomerRecord, CustomerTransactionRecord } from "@/types/customer";
import {
  customerFormSchema,
  recordCustomerChargeSchema,
  recordCustomerPaymentSchema,
  type CustomerFormValues,
} from "@/validations/customer.schema";
import type { z } from "zod";

type PaymentFormValues = z.infer<typeof recordCustomerPaymentSchema>;
type ChargeFormValues = z.infer<typeof recordCustomerChargeSchema>;

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function CustomerManager({
  customers,
  transactions,
}: {
  customers: CustomerRecord[];
  transactions: CustomerTransactionRecord[];
}) {
  const { formatMoney } = useMoneyFormatters();
  const tab = useCustomerPageTab();
  const [editor, setEditor] = useState<CustomerRecord | "new" | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentFor, setPaymentFor] = useState<CustomerRecord | null>(null);
  const [chargeOpen, setChargeOpen] = useState(false);
  const [chargeFor, setChargeFor] = useState<CustomerRecord | null>(null);
  const current = editor === "new" ? null : editor;

  const transactionRows = useMemo(
    () => enrichCustomerTransactions(transactions, customers),
    [transactions, customers],
  );

  const chargeCount = transactionRows.filter((t) => t.type === "charge").length;
  const paymentCount = transactionRows.filter((t) => t.type === "payment").length;

  const customerOptions = useMemo(
    () => customers.map((c) => ({ value: c.id, label: c.name })),
    [customers],
  );

  function openPayment(customer?: CustomerRecord) {
    setPaymentFor(customer ?? null);
    setPaymentOpen(true);
  }

  function openCharge(customer?: CustomerRecord) {
    setChargeFor(customer ?? null);
    setChargeOpen(true);
  }

  const paymentCustomer = paymentFor
    ? customers.find((c) => c.id === paymentFor.id) ?? paymentFor
    : null;

  return (
    <>
      <div className="mb-6">
        <CustomerPageTabs
          counts={{
            customers: customers.length,
            charges: chargeCount,
            payments: paymentCount,
          }}
        />
      </div>

      {tab === "customers" ? (
        <ManagerList
          records={customers}
          columns={[
            { label: "Name" },
            { label: "Phone" },
            { label: "Balance due", align: "right" },
            { label: "Actions", align: "right" },
          ]}
          summary={`${customers.length} customer${customers.length === 1 ? "" : "s"}`}
          searchLabel="Search customers"
          searchText={({ name, phone, email, balanceDue }) =>
            `${name} ${phone ?? ""} ${email ?? ""} ${balanceDue}`
          }
          actions={
            <Button type="button" onClick={() => setEditor("new")}>
              <Plus /> Add customer
            </Button>
          }
          empty={{
            icon: UserRound,
            title: "No customers yet",
            description: "Add customers who buy on account or have running tabs.",
          }}
        >
          {(customer) => (
            <DataTableRow>
              <DataTableCell className="font-semibold">{customer.name}</DataTableCell>
              <DataTableCell className="text-muted-foreground">{customer.phone ?? "—"}</DataTableCell>
              <DataTableCell align="right" className="font-semibold tabular-nums">
                {formatMoney(customer.balanceDue)}
              </DataTableCell>
              <DataTableCell align="right">
                <div className="flex flex-wrap justify-end gap-1">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setEditor(customer)}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={customer.balanceDue <= 0}
                    onClick={() => openPayment(customer)}
                  >
                    Payment
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => openCharge(customer)}>
                    Charge
                  </Button>
                </div>
              </DataTableCell>
            </DataTableRow>
          )}
        </ManagerList>
      ) : null}

      {tab === "charges" ? (
        <CustomerTransactionsList
          type="charge"
          rows={transactionRows}
          actions={
            <Button type="button" onClick={() => openCharge()} disabled={!customers.length}>
              <Receipt /> Record charge
            </Button>
          }
        />
      ) : null}

      {tab === "payments" ? (
        <CustomerTransactionsList
          type="payment"
          rows={transactionRows}
          actions={
            <Button type="button" onClick={() => openPayment()} disabled={!customers.length}>
              <Banknote /> Record payment
            </Button>
          }
        />
      ) : null}

      {editor ? (
        <ManagerRhfForm<CustomerFormValues>
          title={current ? `Edit ${current.name}` : "Add customer"}
          description="Contact details are optional. Balance updates through charges, payments, and account orders."
          action={current ? updateCustomerAction : createCustomerAction}
          id={current?.id}
          schema={customerFormSchema}
          defaultValues={{
            name: current?.name ?? "",
            phone: current?.phone ?? "",
            email: current?.email ?? "",
            notes: current?.notes ?? "",
          }}
          onClose={() => setEditor(null)}
          submitLabel={current ? "Save customer" : "Add customer"}
        >
          <TextField<CustomerFormValues> name="name" label="Name" autoFocus />
          <TextField<CustomerFormValues> name="phone" label="Phone" />
          <TextField<CustomerFormValues> name="email" label="Email" type="email" />
          <TextField<CustomerFormValues> name="notes" label="Notes" />
        </ManagerRhfForm>
      ) : null}

      {paymentOpen ? (
        <ManagerRhfForm<PaymentFormValues>
          title={
            paymentCustomer
              ? `Record payment · ${paymentCustomer.name}`
              : "Record payment"
          }
          description={
            paymentCustomer
              ? `Balance due ${formatMoney(paymentCustomer.balanceDue)}`
              : "Select a customer and amount received."
          }
          action={recordCustomerPaymentAction}
          schema={recordCustomerPaymentSchema}
          defaultValues={{
            customerId: paymentCustomer?.id ?? "",
            amount: paymentCustomer?.balanceDue ?? 0,
            entryDate: todayIso(),
            description: "",
          }}
          onClose={() => {
            setPaymentOpen(false);
            setPaymentFor(null);
          }}
          submitLabel="Record payment"
        >
          {paymentCustomer ? (
            <>
              <HiddenField<PaymentFormValues> name="customerId" />
              <p className="text-sm">
                <span className="text-muted-foreground">Customer · </span>
                <span className="font-medium">{paymentCustomer.name}</span>
              </p>
            </>
          ) : (
            <AppSelectField<PaymentFormValues>
              name="customerId"
              label="Customer"
              options={customerOptions}
              placeholder="Select customer"
            />
          )}
          <TextField<PaymentFormValues> name="amount" label="Amount" type="number" />
          <TextField<PaymentFormValues> name="entryDate" label="Date" type="date" />
          <TextField<PaymentFormValues>
            name="description"
            label="Description"
            placeholder="Cash received"
          />
        </ManagerRhfForm>
      ) : null}

      {chargeOpen ? (
        <ManagerRhfForm<ChargeFormValues>
          title={chargeFor ? `Add charge · ${chargeFor.name}` : "Record charge"}
          description="Posts to accounts receivable and increases the customer balance."
          action={recordCustomerChargeAction}
          schema={recordCustomerChargeSchema}
          defaultValues={{
            customerId: chargeFor?.id ?? "",
            amount: 0,
            entryDate: todayIso(),
            description: "",
          }}
          onClose={() => {
            setChargeOpen(false);
            setChargeFor(null);
          }}
          submitLabel="Record charge"
        >
          {chargeFor ? (
            <>
              <HiddenField<ChargeFormValues> name="customerId" />
              <p className="text-sm">
                <span className="text-muted-foreground">Customer · </span>
                <span className="font-medium">{chargeFor.name}</span>
              </p>
            </>
          ) : (
            <AppSelectField<ChargeFormValues>
              name="customerId"
              label="Customer"
              options={customerOptions}
              placeholder="Select customer"
            />
          )}
          <TextField<ChargeFormValues> name="amount" label="Amount" type="number" />
          <TextField<ChargeFormValues> name="entryDate" label="Date" type="date" />
          <TextField<ChargeFormValues>
            name="description"
            label="Description"
            placeholder="Monthly tab"
          />
        </ManagerRhfForm>
      ) : null}
    </>
  );
}