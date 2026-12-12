"use client";

import { Plus, ReceiptText } from "lucide-react";
import { useState } from "react";

import { ManagerForm } from "@/components/admin/manager-form";
import { ManagerList } from "@/components/admin/manager-list";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { formatMoney } from "@/lib/format/currency";
import { createExpenseAction, createExpenseCategoryAction } from "@/server/actions/expense.actions";
import type { ExpenseRecord } from "@/types/accounting";
import type { ExpenseCategoryRecord } from "@/types/expense-category";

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

export function ExpenseManager({ expenses, categories }: ExpenseManagerProps) {
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState("");
  const code = categories.some((category) => category.code === selectedCode)
    ? selectedCode
    : categories[0]?.code ?? "";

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
            {code && (
              <Button type="button" onClick={() => setExpenseOpen(true)}>
                <Plus /> Record expense
              </Button>
            )}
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

      {expenseOpen && (
        <ManagerForm
          title="Record expense"
          description="This records a cash payment against the selected expense category."
          action={createExpenseAction}
          onClose={() => setExpenseOpen(false)}
          submitLabel="Save expense"
        >
          <div className="flex items-start gap-2">
            <FormField label="Category" htmlFor="expense-category" required className="flex-1">
              <select
                id="expense-category"
                name="accountCode"
                required
                value={code}
                onChange={(event) => setSelectedCode(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-card px-3 shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:text-sm"
              >
                {categories.map((category) => (
                  <option key={category.code} value={category.code}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>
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
            <FormField
              label="Amount ($)"
              htmlFor="expense-amount"
              required
              invalidMessage="Enter $0.01–$10,000,000 with up to two decimal places."
            >
              <Input
                id="expense-amount"
                name="amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                max="10000000"
                required
                placeholder="0.00"
                data-autofocus
              />
            </FormField>
            <FormField label="Date" htmlFor="expense-date" required invalidMessage="Choose a valid date.">
              <Input
                id="expense-date"
                name="entryDate"
                type="date"
                required
                defaultValue={new Date().toISOString().slice(0, 10)}
              />
            </FormField>
          </div>
          <FormField
            label="Description"
            htmlFor="expense-description"
            required
            invalidMessage="Describe the expense in at least two characters."
          >
            <Input
              id="expense-description"
              name="description"
              required
              pattern=".*\S.*\S.*"
              maxLength={240}
              placeholder="e.g. November electricity bill"
            />
          </FormField>
        </ManagerForm>
      )}

      {categoryOpen && (
        <ManagerForm
          title="Add expense category"
          description="This also creates an expense account in your chart of accounts."
          action={createExpenseCategoryAction}
          onClose={() => setCategoryOpen(false)}
          onSuccess={({ categoryCode }) => {
            if (categoryCode) setSelectedCode(categoryCode);
          }}
          submitLabel="Add category"
        >
          <FormField
            label="Category name"
            htmlFor="expense-category-name"
            required
            invalidMessage="Enter a category name with at least two characters."
          >
            <Input
              id="expense-category-name"
              name="name"
              required
              pattern=".*\S.*\S.*"
              maxLength={80}
              data-autofocus
              placeholder="e.g. Insurance"
            />
          </FormField>
        </ManagerForm>
      )}
    </>
  );
}