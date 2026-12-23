"use client";

import { useState } from "react";
import { toast } from "sonner";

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
import {
  createDepartment,
  fetchDepartments,
  updateDepartment,
} from "@/lib/api/departments";
import type { Department, SessionUser } from "@/types";

type DepartmentsClientContentProps = {
  user: SessionUser;
  initialDepartments: Department[];
  canAdmin: boolean;
};

export function DepartmentsClientContent({
  user,
  initialDepartments,
  canAdmin,
}: DepartmentsClientContentProps) {
  const [departments, setDepartments] =
    useState<Department[]>(initialDepartments);
  const [name, setName] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [showInactive, setShowInactive] = useState(true);

  const visible = departments.filter(
    (d) => showInactive || d.is_active,
  );

  async function reload() {
    const data = await fetchDepartments({ includeInactive: canAdmin });
    setDepartments(data);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!canAdmin) return;
    setPendingId("new");
    try {
      await createDepartment({ name: name.trim() });
      setName("");
      toast.success("Department created");
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create");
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
        <h1 className="text-2xl font-semibold tracking-tight">Departments</h1>
        <p className="text-muted-foreground text-sm">
          Structure teams within your organisation. Assign members on the{" "}
          <span className="text-foreground">Employees</span> page.
        </p>
      </div>

      {canAdmin ? (
        <Card>
          <CardHeader>
            <CardTitle>New department</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleCreate}
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="grid flex-1 gap-2 max-w-md">
                <Label htmlFor="dept-name">Name</Label>
                <Input
                  id="dept-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                />
              </div>
              <Button type="submit" disabled={pendingId === "new"}>
                Create
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>All departments</CardTitle>
          {canAdmin ? (
            <CardDescription>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={showInactive}
                  onChange={(e) => setShowInactive(e.target.checked)}
                />
                Show inactive
              </label>
            </CardDescription>
          ) : null}
        </CardHeader>
        <CardContent>
          {visible.length === 0 ? (
            <p className="text-muted-foreground text-sm">No departments yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  {canAdmin ? (
                    <TableHead className="text-right">Actions</TableHead>
                  ) : null}
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((d) => (
                  <DepartmentRow
                    key={d.id}
                    department={d}
                    canAdmin={canAdmin}
                    pending={pendingId === d.id}
                    onSave={async (newName) => {
                      setPendingId(d.id);
                      try {
                        await updateDepartment(d.id, { name: newName });
                        toast.success("Department updated");
                        await reload();
                      } catch (err) {
                        toast.error(
                          err instanceof Error ? err.message : "Update failed",
                        );
                      } finally {
                        setPendingId(null);
                      }
                    }}
                    onDeactivate={async () => {
                      setPendingId(d.id);
                      try {
                        await updateDepartment(d.id, { is_active: false });
                        toast.success("Department deactivated");
                        await reload();
                      } catch (err) {
                        toast.error(
                          err instanceof Error ? err.message : "Update failed",
                        );
                      } finally {
                        setPendingId(null);
                      }
                    }}
                    onReactivate={async () => {
                      setPendingId(d.id);
                      try {
                        await updateDepartment(d.id, { is_active: true });
                        toast.success("Department reactivated");
                        await reload();
                      } catch (err) {
                        toast.error(
                          err instanceof Error ? err.message : "Update failed",
                        );
                      } finally {
                        setPendingId(null);
                      }
                    }}
                  />
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DepartmentRow({
  department,
  canAdmin,
  pending,
  onSave,
  onDeactivate,
  onReactivate,
}: {
  department: Department;
  canAdmin: boolean;
  pending: boolean;
  onSave: (name: string) => Promise<void>;
  onDeactivate: () => Promise<void>;
  onReactivate: () => Promise<void>;
}) {
  const [editName, setEditName] = useState(department.name);

  return (
    <TableRow className={!department.is_active ? "opacity-60" : undefined}>
      <TableCell>
        {canAdmin && department.is_active ? (
          <Input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="max-w-xs"
          />
        ) : (
          <span className="font-medium">{department.name}</span>
        )}
      </TableCell>
      <TableCell>
        <Badge variant={department.is_active ? "default" : "secondary"}>
          {department.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      {canAdmin ? (
        <TableCell className="space-x-2 text-right">
          {department.is_active ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={pending || editName.trim() === department.name}
                onClick={() => void onSave(editName.trim())}
              >
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={pending}
                onClick={() => void onDeactivate()}
              >
                Deactivate
              </Button>
            </>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => void onReactivate()}
            >
              Reactivate
            </Button>
          )}
        </TableCell>
      ) : null}
    </TableRow>
  );
}