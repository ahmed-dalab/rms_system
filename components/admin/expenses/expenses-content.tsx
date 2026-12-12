import dynamic from "next/dynamic";

import { AdminPageShell } from "@/components/admin/admin-page-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/server/auth/guards";
import { listExpenseCategories } from "@/server/db/repositories/expense-category.repository";
import { listExpenses } from "@/server/db/repositories/expense.repository";

const ExpenseManager = dynamic(
  () =>
    import("@/components/admin/expenses/expense-manager.client").then(
      (mod) => mod.ExpenseManager,
    ),
  { loading: () => <Skeleton className="h-48 w-full" /> },
);

export async function ExpensesContent() {
  await requireRole("admin");
  const [expenses, categories] = await Promise.all([
    listExpenses(),
    listExpenseCategories(),
  ]);

  return (
    <AdminPageShell
      title="Expenses"
      description="Operating costs recorded as journal entries (salaries, utilities, rent, and more)."
    >
      <ExpenseManager expenses={expenses} categories={categories} />
    </AdminPageShell>
  );
}