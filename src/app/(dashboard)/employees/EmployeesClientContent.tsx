"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { DepartmentSelect } from "@/components/organization/department-select";
import { RoleSelect } from "@/components/organization/role-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { OrganizationRole } from "@/lib/constants/org-roles";
import {
  addOrganizationMember,
  fetchOrganizationMembers,
  updateOrganizationMember,
} from "@/lib/api/org-members-api";
import type {
  Department,
  OrganizationMemberListItem,
  SessionUser,
} from "@/types";

type EmployeesClientContentProps = {
  user: SessionUser;
  initialMembers: OrganizationMemberListItem[];
  departments: Department[];
  canAdmin: boolean;
};

export function EmployeesClientContent({
  user,
  initialMembers,
  departments,
  canAdmin,
}: EmployeesClientContentProps) {
  const [members, setMembers] =
    useState<OrganizationMemberListItem[]>(initialMembers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<OrganizationRole | "all">("all");
  const [showInactive, setShowInactive] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [addEmail, setAddEmail] = useState("");
  const [addRole, setAddRole] = useState<OrganizationRole>("employee");

  const filtered = useMemo(() => {
    return members.filter((m) => {
      if (!showInactive && !m.is_active) {
        return false;
      }
      if (roleFilter !== "all" && m.role !== roleFilter) {
        return false;
      }
      const q = search.trim().toLowerCase();
      if (!q) {
        return true;
      }
      return (
        m.email.toLowerCase().includes(q) ||
        (m.full_name?.toLowerCase().includes(q) ?? false) ||
        (m.department_name?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [members, search, roleFilter, showInactive]);

  async function reload() {
    const data = await fetchOrganizationMembers({
      includeInactive: canAdmin,
    });
    setMembers(data);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!canAdmin) return;
    setPendingId("add");
    try {
      await addOrganizationMember({ email: addEmail.trim(), role: addRole });
      setAddEmail("");
      toast.success("Member added");
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add");
    } finally {
      setPendingId(null);
    }
  }

  async function patchMember(
    memberId: string,
    patch: Parameters<typeof updateOrganizationMember>[1],
  ) {
    setPendingId(memberId);
    try {
      const updated = await updateOrganizationMember(memberId, patch);
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? updated : m)),
      );
      toast.success("Member updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setPendingId(null);
    }
  }

  if (!user.activeOrganizationId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select an organisation</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Employees</h1>
        <p className="text-muted-foreground text-sm">
          Organisation members, roles, and departments.{" "}
          {canAdmin ? (
            <Link href="/settings" className="text-primary underline-offset-4 hover:underline">
              Invitations
            </Link>
          ) : (
            "View only."
          )}
        </p>
      </div>

      {canAdmin ? (
        <Card>
          <CardHeader>
            <CardTitle>Add member</CardTitle>
            <CardDescription>
              Existing FMS account required. Use Settings for invitation links.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleAdd}
              className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end"
            >
              <div className="grid min-w-[200px] flex-1 gap-2">
                <Label htmlFor="emp-email">Email</Label>
                <Input
                  id="emp-email"
                  type="email"
                  value={addEmail}
                  onChange={(e) => setAddEmail(e.target.value)}
                  required
                />
              </div>
              <div className="grid min-w-[160px] gap-2">
                <Label htmlFor="emp-role">Role</Label>
                <RoleSelect
                  id="emp-role"
                  value={addRole}
                  onChange={setAddRole}
                />
              </div>
              <Button type="submit" disabled={pendingId === "add"}>
                Add
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Directory</CardTitle>
          <CardDescription>
            {filtered.length} of {members.length} members shown
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Input
              placeholder="Search name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-sm"
            />
            <select
              className="border-input bg-background h-9 rounded-md border px-2 text-sm"
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as OrganizationRole | "all")
              }
            >
              <option value="all">All roles</option>
              <option value="org_admin">Organisation admin</option>
              <option value="process_manager">Process manager</option>
              <option value="employee">Employee</option>
              <option value="viewer">Viewer</option>
            </select>
            {canAdmin ? (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={showInactive}
                  onChange={(e) => setShowInactive(e.target.checked)}
                />
                Show inactive
              </label>
            ) : null}
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                {canAdmin ? (
                  <TableHead className="text-right">Actions</TableHead>
                ) : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m) => (
                <EmployeeRow
                  key={m.id}
                  member={m}
                  departments={departments}
                  canAdmin={canAdmin}
                  isSelf={m.user_id === user.id}
                  pending={pendingId === m.id}
                  onPatch={(patch) => void patchMember(m.id, patch)}
                />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

type EmployeeRowProps = {
  member: OrganizationMemberListItem;
  departments: Department[];
  canAdmin: boolean;
  isSelf: boolean;
  pending: boolean;
  onPatch: (
    patch: Parameters<typeof updateOrganizationMember>[1],
  ) => void;
};

function EmployeeRow({
  member,
  departments,
  canAdmin,
  isSelf,
  pending,
  onPatch,
}: EmployeeRowProps) {
  const [role, setRole] = useState(member.role);
  const [departmentId, setDepartmentId] = useState(member.department_id ?? "");

  return (
    <TableRow className={!member.is_active ? "opacity-60" : undefined}>
      <TableCell className="font-medium">
        {member.full_name ?? "—"}
        {isSelf ? (
          <span className="text-muted-foreground ml-1 text-xs">(you)</span>
        ) : null}
      </TableCell>
      <TableCell>{member.email}</TableCell>
      <TableCell>
        {canAdmin && member.is_active ? (
          <RoleSelect value={role} onChange={setRole} disabled={pending} />
        ) : (
          <Badge variant="outline" className="capitalize">
            {member.role.replaceAll("_", " ")}
          </Badge>
        )}
      </TableCell>
      <TableCell>
        {canAdmin && member.is_active ? (
          <DepartmentSelect
            departments={departments}
            value={departmentId}
            onChange={setDepartmentId}
            disabled={pending}
          />
        ) : (
          (member.department_name ?? "—")
        )}
      </TableCell>
      <TableCell>
        <Badge variant={member.is_active ? "default" : "secondary"}>
          {member.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      {canAdmin ? (
        <TableCell className="space-x-2 text-right">
          {member.is_active ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={
                  pending ||
                  (role === member.role &&
                    (departmentId || null) === (member.department_id ?? null))
                }
                onClick={() =>
                  onPatch({
                    role,
                    department_id: departmentId ? departmentId : null,
                  })
                }
              >
                Save
              </Button>
              {!isSelf ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={pending}
                  onClick={() => onPatch({ is_active: false })}
                >
                  Deactivate
                </Button>
              ) : null}
            </>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => onPatch({ is_active: true, role })}
            >
              Reactivate
            </Button>
          )}
        </TableCell>
      ) : null}
    </TableRow>
  );
}