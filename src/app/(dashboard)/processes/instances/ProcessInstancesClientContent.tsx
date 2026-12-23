"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { LaunchProcessInstanceDialog } from "@/components/processes/launch-process-instance-dialog";
import { ProcessesNav } from "@/components/processes/processes-nav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchProcessInstances } from "@/lib/api/process-instances";
import type { ProcessInstanceListItem, SessionUser } from "@/types";

type ProcessInstancesClientContentProps = {
  user: SessionUser;
  initialInstances: ProcessInstanceListItem[];
};

export function ProcessInstancesClientContent({
  user,
  initialInstances,
}: ProcessInstancesClientContentProps) {
  const [instances, setInstances] =
    useState<ProcessInstanceListItem[]>(initialInstances);

  const reload = useCallback(async () => {
    try {
      const data = await fetchProcessInstances();
      setInstances(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load instances");
    }
  }, []);

  const canLaunch =
    (user.activeRole === "org_admin" ||
      user.activeRole === "process_manager") &&
    user.activeOrganizationId;

  if (!user.activeOrganizationId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select an organisation</CardTitle>
          <CardDescription>Process instances belong to an organisation.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <ProcessesNav />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Process instances</h1>
          <p className="text-muted-foreground text-sm">
            Live runs of published template versions.
          </p>
        </div>
        {canLaunch ? (
          <LaunchProcessInstanceDialog
            currentUserId={user.id}
            onLaunched={() => void reload()}
          />
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Running processes</CardTitle>
          <CardDescription>
            {canLaunch
              ? "Launch from a published template to create tasks automatically."
              : "Only org admins and process managers can launch instances."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {instances.length === 0 ? (
            <p className="text-muted-foreground text-sm">No instances yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Template</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tasks</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {instances.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>
                      {row.template_name ?? "—"}
                      {row.version_number != null ? ` v${row.version_number}` : ""}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {row.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{row.task_count}</TableCell>
                    <TableCell className="text-right">
                      <Link href={`/processes/instances/${row.id}`}>
                        <Button variant="outline" size="sm" type="button">
                          View
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}