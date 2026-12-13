"use client";

import { useMemo, useState } from "react";

import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/components/layout/data-table";
import { EmptyState } from "@/components/layout/empty-state";
import { Input } from "@/components/ui/input";
import { formatIsoUtcAuditWhen } from "@/lib/format/datetime";
import type { AuditLogRecord } from "@/types/audit";
import { ScrollText } from "lucide-react";

export function AuditLogTable({ logs }: { logs: AuditLogRecord[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = useMemo(
    () =>
      q
        ? logs.filter((log) =>
            `${log.action} ${log.summary} ${log.actorName} ${log.entityType}`.toLowerCase().includes(q),
          )
        : logs,
    [logs, q],
  );

  if (!logs.length) {
    return (
      <EmptyState
        icon={ScrollText}
        title="No audit entries yet"
        description="Actions such as saving settings, creating orders, and recording customer payments appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search action, summary, or user"
        aria-label="Search audit log"
        className="max-w-md rounded-xl bg-card shadow-xs"
      />
      <DataTable>
        <DataTableHead>
          <DataTableHeaderCell>When</DataTableHeaderCell>
          <DataTableHeaderCell>Action</DataTableHeaderCell>
          <DataTableHeaderCell>Summary</DataTableHeaderCell>
          <DataTableHeaderCell>User</DataTableHeaderCell>
        </DataTableHead>
        <DataTableBody>
          {rows.map((log) => (
            <DataTableRow key={log.id}>
              <DataTableCell className="text-muted-foreground whitespace-nowrap">
                <time dateTime={log.createdAt}>
                  {formatIsoUtcAuditWhen(log.createdAt)}
                </time>
              </DataTableCell>
              <DataTableCell className="font-mono text-xs">{log.action}</DataTableCell>
              <DataTableCell>{log.summary}</DataTableCell>
              <DataTableCell className="text-muted-foreground">
                {log.actorName}
                <span className="text-xs"> · {log.actorRole}</span>
              </DataTableCell>
            </DataTableRow>
          ))}
        </DataTableBody>
      </DataTable>
    </div>
  );
}