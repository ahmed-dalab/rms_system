"use client";

import { Plus, ReceiptText } from "lucide-react";
import { useState } from "react";

import { ManagerRhfForm } from "@/components/admin/manager-rhf-form";
import { ManagerList } from "@/components/admin/manager-list";
import {
  AppSelectField,
  TextField,
} from "@/components/forms/rhf-fields";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format/currency";
import { createExpenseAction, createExpenseCategoryAction } from "@/server/actions/expense.actions";
import type { ExpenseRecord } from "@/types/accounting";
import type { ExpenseCategoryRecord } from "@/types/expense-category";
import { createExpenseSchema } from "@/validations/expense.schema";
import {
  expenseCategoryFormSchema,
  type ExpenseCategoryFormValues,
} from "@/validations/expense-category.schema";
import type { z } from "zod";

type ExpenseFormValues = z.infer<typeof createExpenseSchema>;

type ExpenseManagerProps = {
  expenses: ExpenseRecord[];
  categories: ExpenseCategoryRecord[];
};

const expenseDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function ExpenseManager({ expenses, categories }: ExpenseManagerProps) {
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState("");
  const code = categories.some((category) => category.code === selectedCode)
    ? selectedCode
    : categories[0]?.code ?? "";

  const categoryOptions = categories.map((category) => ({
    value: category.code,
    label: category.name,
  }));

  return (
    <>
      <ManagerList
        records={expenses}
        columns={[
          { label: "Date" },
          { label: "Category" },
          { label: "Description" },
          { label: "Amount", align: "right" },
        ]}
        summary={`${expenses.length} expense${expenses.length === 1 ? "" : "s"}`}
        searchLabel="Search expenses"
        searchText={({ accountName, entryDate, description, amount }) =>
          `${accountName} ${entryDate} ${description} ${amount}`
        }
        actions={
          <>
            <Button
              type="button"
              variant={code ? "outline" : "default"}
              onClick={() => setCategoryOpen(true)}
            >
              <Plus /> Add category
            </Button>
            {code ? (
              <Button type="button" onClick={() => setExpenseOpen(true)}>
                <Plus /> Record expense
              </Button>
            ) : null}
          </>
        }
        empty={{
          icon: ReceiptText,
          title: "No expenses recorded",
          description: code
            ? "Record salaries, utilities, rent, and other operating costs."
            : "Create your first expense category to start recording costs.",
        }}
      >
        {(expense) => (
          <DataTableRow>
            <DataTableCell className="text-muted-foreground">
              <time dateTime={expense.entryDate}>{expenseDate.format(new Date(expense.entryDate))}</time>
            </DataTableCell>
            <DataTableCell className="font-medium">{expense.accountName}</DataTableCell>
            <DataTableCell className="text-muted-foreground md:max-w-xs">
              {expense.description}
            </DataTableCell>
            <DataTableCell align="right" className="font-semibold">
              {formatMoney(expense.amount)}
            </DataTableCell>
          </DataTableRow>
        )}
      </ManagerList>

      {expenseOpen && code ? (
        <ManagerRhfForm<ExpenseFormValues>
          title="Record expense"
          description="This records a cash payment against the selected expense category."
          action={createExpenseAction}
          schema={createExpenseSchema}
          defaultValues={{
            accountCode: code,
            amount: 0,
            entryDate: todayIso(),
            description: "",
          }}
          onClose={() => setExpenseOpen(false)}
          submitLabel="Save expense"
        >
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <AppSelectField<ExpenseFormValues>
                name="accountCode"
                label="Category"
                options={categoryOptions}
                inputId="expense-category"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="mt-7 shrink-0"
              title="Add expense category"
              aria-label="Add expense category"
              onClick={() => setCategoryOpen(true)}
            >
              <Plus />
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField<ExpenseFormValues>
              name="amount"
              label="Amount"
              type="number"
              placeholder="0.00"
            />
            <TextField<ExpenseFormValues> name="entryDate" label="Date" type="date" />
          </div>
          <TextField<ExpenseFormValues>
            name="description"
            label="Description"
            placeholder="e.g. November electricity bill"
          />
        </ManagerRhfForm>
      ) : null}

      {categoryOpen ? (
        <ManagerRhfForm<ExpenseCategoryFormValues>
          title="Add expense category"
          description="This also creates an expense account in your chart of accounts."
          action={createExpenseCategoryAction}
          schema={expenseCategoryFormSchema}
          defaultValues={{ name: "" }}
          onClose={() => setCategoryOpen(false)}
          onSuccess={({ categoryCode }) => {
            if (categoryCode) {
              setSelectedCode(categoryCode);
            }
          }}
          submitLabel="Add category"
        >
          <TextField<ExpenseCategoryFormValues>
            name="name"
            label="Category name"
            placeholder="e.g. Insurance"
            autoFocus
          />
        </ManagerRhfForm>
      ) : null}
    </>
  );
}