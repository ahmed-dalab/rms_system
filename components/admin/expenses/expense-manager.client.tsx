"use client";

import { Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/layout/data-table";
import { EmptyState } from "@/components/layout/empty-state";
import { PageToolbar } from "@/components/layout/page-toolbar";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { formatMoney } from "@/lib/format/currency";
import {
  createExpenseAction,
  createExpenseCategoryAction,
  type ExpenseActionState,
  type ExpenseCategoryActionState,
} from "@/server/actions/expense.actions";
import type { ExpenseRecord } from "@/types/accounting";
import type { ExpenseCategoryRecord } from "@/types/expense-category";

const expenseInitial: ExpenseActionState = { ok: false, message: "" };
const categoryInitial: ExpenseCategoryActionState = { ok: false, message: "" };

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

type ExpenseManagerProps = {
  expenses: ExpenseRecord[];
  categories: ExpenseCategoryRecord[];
};

export function ExpenseManager({ expenses, categories }: ExpenseManagerProps) {
  const router = useRouter();
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState(categories[0]?.code ?? "");

  const [expenseState, expenseFormAction, expensePending] = useActionState(
    createExpenseAction,
    expenseInitial,
  );
  const [categoryState, categoryFormAction, categoryPending] = useActionState(
    createExpenseCategoryAction,
    categoryInitial,
  );

  useEffect(() => {
    if (categories.length === 0) {
      setSelectedCode("");
      return;
    }
    if (!categories.some((c) => c.code === selectedCode)) {
      setSelectedCode(categories[0].code);
    }
  }, [categories, selectedCode]);

  useEffect(() => {
    if (expenseState.ok) {
      setExpenseOpen(false);
      router.refresh();
    }
  }, [expenseState.ok, router]);

  useEffect(() => {
    if (categoryState.ok) {
      setCategoryOpen(false);
      if (categoryState.categoryCode) {
        setSelectedCode(categoryState.categoryCode);
      }
      router.refresh();
    }
  }, [categoryState.ok, categoryState.categoryCode, router]);

  const canRecord = categories.length > 0;

  return (
    <div className="space-y-4">
      <PageToolbar>
        <p className="text-sm text-muted-foreground">
          Categories are stored in your chart of accounts. Add a category with
          the plus button next to the dropdown.
        </p>
        <Button
          type="button"
          size="sm"
          disabled={!canRecord}
          onClick={() => setExpenseOpen(true)}
        >
          <Plus />
          Record expense
        </Button>
      </PageToolbar>

      {expenses.length === 0 ? (
        <EmptyState
          title="No expenses recorded"
          description={
            canRecord
              ? "Record salaries, utilities, rent, and other operating costs."
              : "Add an expense category first, then record expenses."
          }
          action={
            canRecord ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setExpenseOpen(true)}
              >
                Record expense
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => setCategoryOpen(true)}
              >
                Add category
              </Button>
            )
          }
        />
      ) : (
        <DataTable>
          <DataTableHead>
            <DataTableHeaderCell>Date</DataTableHeaderCell>
            <DataTableHeaderCell>Category</DataTableHeaderCell>
            <DataTableHeaderCell>Description</DataTableHeaderCell>
            <DataTableHeaderCell align="right">Amount</DataTableHeaderCell>
          </DataTableHead>
          <DataTableBody>
            {expenses.map((expense) => (
              <DataTableRow key={expense.id}>
                <DataTableCell className="text-muted-foreground">
                  {expense.entryDate}
                </DataTableCell>
                <DataTableCell className="font-medium">
                  {expense.accountName}
                </DataTableCell>
                <DataTableCell className="max-w-xs truncate text-muted-foreground">
                  {expense.description}
                </DataTableCell>
                <DataTableCell align="right" className="font-medium tabular-nums">
                  {formatMoney(expense.amount)}
                </DataTableCell>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}

      <Modal
        open={categoryOpen}
        onClose={() => setCategoryOpen(false)}
        title="Add expense category"
        description="Creates a ledger account in the 5100–5999 range (e.g. Marketing)."
      >
        <form action={categoryFormAction} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="expense-category-name">Category name</Label>
            <Input
              id="expense-category-name"
              name="name"
              required
              maxLength={80}
              autoFocus
              placeholder="e.g. Insurance"
            />
          </div>
          <ActionMessage message={categoryState.message} ok={categoryState.ok} />
          <Button type="submit" className="w-full" disabled={categoryPending}>
            {categoryPending ? (
              <>
                <Loader2 className="animate-spin" />
                Adding…
              </>
            ) : (
              "Add category"
            )}
          </Button>
        </form>
      </Modal>

      <Modal
        open={expenseOpen}
        onClose={() => setExpenseOpen(false)}
        title="Record expense"
        description="Creates a journal entry: expense account (debit) and cash (credit)."
      >
        <form action={expenseFormAction} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="expense-category">Category</Label>
            <div className="flex gap-2">
              <select
                id="expense-category"
                name="accountCode"
                required
                value={selectedCode}
                onChange={(event) => setSelectedCode(event.target.value)}
                className="flex h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm shadow-sm"
              >
                {categories.map((category) => (
                  <option key={category.code} value={category.code}>
                    {category.name}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0"
                title="Add category"
                aria-label="Add expense category"
                onClick={() => setCategoryOpen(true)}
              >
                <Plus className="size-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expense-amount">Amount</Label>
            <Input
              id="expense-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expense-date">Date</Label>
            <Input
              id="expense-date"
              name="entryDate"
              type="date"
              required
              defaultValue={todayIso()}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expense-description">Description</Label>
            <Input
              id="expense-description"
              name="description"
              required
              maxLength={240}
              placeholder="e.g. November electricity bill"
            />
          </div>

          <ActionMessage message={expenseState.message} ok={expenseState.ok} />
          <Button type="submit" className="w-full" disabled={expensePending}>
            {expensePending ? (
              <>
                <Loader2 className="animate-spin" />
                Saving…
              </>
            ) : (
              "Save expense"
            )}
          </Button>
        </form>
      </Modal>
    </div>
  );
}