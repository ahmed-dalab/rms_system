"use client";

import { Plus, Users } from "lucide-react";
import { useState } from "react";

import { ManagerRhfForm } from "@/components/admin/manager-rhf-form";
import { ManagerList, RowActions } from "@/components/admin/manager-list";
import { TextField } from "@/components/forms/rhf-fields";
import { DataTableCell, DataTableRow } from "@/components/layout/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  createWaiterAction,
  deleteWaiterAction,
  updateWaiterAction,
} from "@/server/actions/staff.actions";
import type { StaffMember } from "@/types/staff";
import {
  createWaiterSchema,
  updateWaiterFormSchema,
  type CreateWaiterInput,
} from "@/validations/staff.schema";
import type { z } from "zod";

type UpdateWaiterFormValues = z.infer<typeof updateWaiterFormSchema>;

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

      {editor === "new" ? (
        <ManagerRhfForm<CreateWaiterInput>
          title="Add staff member"
          description="Create a waiter account with access to orders and the register."
          action={createWaiterAction}
          schema={createWaiterSchema}
          defaultValues={{ displayName: "", email: "", password: "" }}
          onClose={() => setEditor(null)}
          submitLabel="Create account"
        >
          <TextField<CreateWaiterInput> name="displayName" label="Full name" autoFocus />
          <TextField<CreateWaiterInput> name="email" label="Email" type="email" placeholder="name@example.com" />
          <TextField<CreateWaiterInput>
            name="password"
            label="Password"
            type="password"
            description="Use at least six characters."
          />
        </ManagerRhfForm>
      ) : null}

      {editor && editor !== "new" ? (
        <ManagerRhfForm<UpdateWaiterFormValues>
          title="Edit staff member"
          description="Update this waiter’s sign-in details."
          id={editor.id}
          action={updateWaiterAction}
          schema={updateWaiterFormSchema}
          defaultValues={{
            displayName: editor.displayName ?? "",
            email: editor.email,
            password: "",
          }}
          onClose={() => setEditor(null)}
          submitLabel="Save changes"
        >
          <TextField<UpdateWaiterFormValues> name="displayName" label="Full name" autoFocus />
          <TextField<UpdateWaiterFormValues> name="email" label="Email" type="email" />
          <TextField<UpdateWaiterFormValues>
            name="password"
            label="New password"
            type="password"
            description="Leave blank to keep the current password."
          />
        </ManagerRhfForm>
      ) : null}
    </>
  );
}