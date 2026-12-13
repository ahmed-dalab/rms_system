import Link from "next/link";

import { balanceSheetAccountPath } from "@/lib/accounting/balance-sheet-routes";
import { formatMoney } from "@/lib/format/currency";
import { cn } from "@/lib/utils";
import type { BalanceSheetLine, BalanceSheetReport, BalanceSheetSection } from "@/types/accounting";

type BalanceSheetTableProps = {
  report: BalanceSheetReport;
};

function AccountLineLink({ line, asOf }: { line: BalanceSheetLine; asOf: string }) {
  const href = balanceSheetAccountPath(line.accountCode, asOf);

  return (
    <li>
      <Link
        href={href}
        className="flex items-center justify-between gap-4 px-4 py-3 text-sm transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <div className="min-w-0">
          <p className="font-medium text-primary underline-offset-2 hover:underline">
            {line.accountName}
          </p>
          <p className="text-xs text-muted-foreground">{line.accountCode}</p>
        </div>
        <span className="print-money shrink-0 font-medium tabular-nums text-primary underline-offset-2 hover:underline">
          {formatMoney(line.amount)}
        </span>
      </Link>
    </li>
  );
}

function SectionLines({ section, asOf }: { section: BalanceSheetSection; asOf: string }) {
  return (
    <section>
      <h3 className="border-b border-border bg-muted/40 px-4 py-2.5 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {section.title}
      </h3>
      {section.lines.length === 0 ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">No balances</p>
      ) : (
        <ul className="divide-y divide-border">
          {section.lines.map((line) => (
            <AccountLineLink key={line.accountCode} line={line} asOf={asOf} />
          ))}
        </ul>
      )}
    </section>
  );
}

function ColumnFooter({
  label,
  amount,
}: {
  label: string;
  amount: number;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-border bg-muted/20 px-4 py-3 text-sm font-semibold">
      <span>{label}</span>
      <span className="print-money tabular-nums">{formatMoney(amount)}</span>
    </div>
  );
}

export function BalanceSheetTable({ report }: BalanceSheetTableProps) {
  return (
    <div className="print-report surface overflow-hidden">
      <p className="app-print-hide border-b border-border px-4 py-2 text-xs text-muted-foreground">
        Open an account name or amount to view ledger detail.
      </p>
      <div className="grid lg:grid-cols-2 lg:divide-x lg:divide-border print:grid-cols-2 print:divide-x">
        <div className="flex flex-col border-b border-border lg:border-b-0">
          <SectionLines section={report.assets} asOf={report.asOf} />
          <ColumnFooter label="Total assets" amount={report.totalAssets} />
        </div>

        <div className="flex flex-col">
          <SectionLines section={report.liabilities} asOf={report.asOf} />
          <ColumnFooter label="Total liabilities" amount={report.liabilities.total} />
          <div className="border-t border-border">
            <SectionLines section={report.equity} asOf={report.asOf} />
            <ColumnFooter label="Total equity" amount={report.equity.total} />
          </div>
        </div>
      </div>

      <div className="grid border-t border-border bg-muted/50 lg:grid-cols-2 lg:divide-x lg:divide-border print:grid-cols-2">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-4 py-4 lg:border-b-0">
          <span className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Total assets
          </span>
          <span className="print-money text-xl font-bold tabular-nums text-primary">
            {formatMoney(report.totalAssets)}
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4">
          <span className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Total liabilities & equity
          </span>
          <span className="print-money text-xl font-bold tabular-nums">
            {formatMoney(report.totalLiabilitiesAndEquity)}
          </span>
        </div>
      </div>

      <p
        className={cn(
          "border-t border-border px-4 py-3 text-center text-sm",
          report.balanced ? "text-muted-foreground" : "text-destructive",
        )}
      >
        {report.balanced
          ? "Assets equal liabilities plus equity."
          : "Totals do not balance — review journal entries."}
      </p>
    </div>
  );
}