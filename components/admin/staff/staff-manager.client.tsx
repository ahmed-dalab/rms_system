"use client";

import { Plus, Users } from "lucide-react";
import { useState } from "react";

import { ManagerForm } from "@/components/admin/manager-form";
import { ManagerList, RowActions } from "@/components/admin/manager-list";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  createWaiterAction,
  deleteWaiterAction,
  updateWaiterAction,
} from "@/server/actions/staff.actions";
import type { StaffMember } from "@/types/staff";

const joinedDate = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function StaffManager({ staff }: { staff: StaffMember[] }) {
  const [editor, setEditor] = useState<StaffMember | "new" | null>(null);
  const current = editor === "new" ? null : editor;
  const waiters = staff.filter((member) => member.role === "waiter").length;
  const admins = staff.length - waiters;

  return (
    <>
      <ManagerList
        records={staff}
        columns={[
          { label: "Name" },
          { label: "Email" },
          { label: "Role" },
          { label: "Joined" },
          { label: "Actions", align: "right" },
        ]}
        summary={`${waiters} waiter${waiters === 1 ? "" : "s"} · ${admins} admin${admins === 1 ? "" : "s"}`}
        searchLabel="Search name, email or role"
        searchText={({ displayName, email, role }) => `${displayName ?? ""} ${email} ${role}`}
        actions={
          <Button type="button" onClick={() => setEditor("new")}>
            <Plus /> Add staff
          </Button>
        }
        empty={{
          icon: Users,
          title: "No team members yet",
          description: "Create a waiter account to give a team member access to orders and the register.",
        }}
      >
        {(member) => (
          <DataTableRow>
            <DataTableCell className="font-semibold">{member.displayName ?? "—"}</DataTableCell>
            <DataTableCell className="text-muted-foreground">{member.email}</DataTableCell>
            <DataTableCell>
              <Badge
                variant="muted"
                className={`rounded-full px-2.5 py-1 text-xs capitalize ${member.role === "admin" ? "bg-accent text-accent-foreground" : ""}`}
              >
                {member.role}
              </Badge>
            </DataTableCell>
            <DataTableCell className="text-muted-foreground">
              <time dateTime={member.createdAt}>{joinedDate.format(new Date(member.createdAt))}</time>
            </DataTableCell>
            <DataTableCell align="right">
              {member.role === "waiter" ? (
                <RowActions
                  itemName={member.displayName ?? member.email}
                  description="This permanently removes the waiter account and its sign-in access."
                  id={member.id}
                  onEdit={() => setEditor(member)}
                  action={deleteWaiterAction}
                />
              ) : (
                <span className="text-xs text-muted-foreground">Read only</span>
              )}
            </DataTableCell>
          </DataTableRow>
        )}
      </ManagerList>

      {editor && (
        <ManagerForm
          title={current ? "Edit staff member" : "Add staff member"}
          description={current ? "Update this waiter’s sign-in details." : "Create a waiter account with access to orders and the register."}
          id={current?.id}
          action={current ? updateWaiterAction : createWaiterAction}
          onClose={() => setEditor(null)}
          submitLabel={current ? "Save changes" : "Create account"}
        >
          <FormField
            label="Full name"
            htmlFor="staff-name"
            required
            invalidMessage="Enter a name with at least two characters."
          >
            <Input
              id="staff-name"
              name="displayName"
              defaultValue={current?.displayName ?? ""}
              pattern=".*\S.*\S.*"
              autoComplete="off"
              required
              data-autofocus
            />
          </FormField>
          <FormField
            label="Email"
            htmlFor="staff-email"
            required
            invalidMessage="Enter a valid email, such as name@example.com."
          >
            <Input
              id="staff-email"
              name="email"
              type="email"
              pattern=".+@.+\..+"
              autoComplete="off"
              defaultValue={current?.email}
              placeholder="name@example.com"
              required
            />
          </FormField>
          <FormField
            label={current ? "New password" : "Password"}
            htmlFor="staff-password"
            required={!current}
            hint={current ? "Leave blank to keep the current password." : "Use at least six characters."}
            invalidMessage="Enter a password with at least six characters."
          >
            <Input
              id="staff-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required={!current}
              minLength={6}
            />
          </FormField>
        </ManagerForm>
      )}
    </>
  );
}
