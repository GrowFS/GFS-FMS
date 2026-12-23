"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { MemberSelect } from "@/components/processes/member-select";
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
import { INSTANCE_MANAGER_ROLES } from "@/lib/constants/instance-roles";
import type { OrganizationRole } from "@/lib/constants/org-roles";
import {
  assignInstanceTask,
  updateInstanceTaskTargetDate,
} from "@/lib/api/task-assignments";
import {
  dateInputToPlannedEndAt,
  formatTargetDate,
  toDateInputValue,
} from "@/lib/format/target-date";
import { Input } from "@/components/ui/input";
import type {
  OrganizationMemberListItem,
  ProcessInstanceDetail,
  SessionUser,
} from "@/types";

type ProcessInstanceDetailClientProps = {
  user: SessionUser;
  detail: ProcessInstanceDetail;
  members: OrganizationMemberListItem[];
};

function canManageAssignments(role: OrganizationRole | null): boolean {
  return role !== null && INSTANCE_MANAGER_ROLES.includes(role);
}

export function ProcessInstanceDetailClient({
  user,
  detail: initialDetail,
  members,
}: ProcessInstanceDetailClientProps) {
  const [detail, setDetail] = useState(initialDetail);
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);
  const [draftTargetDate, setDraftTargetDate] = useState<Record<string, string>>(
    () => {
      const map: Record<string, string> = {};
      for (const task of initialDetail.tasks) {
        map[task.id] = toDateInputValue(task.planned_end_at);
      }
      return map;
    },
  );
  const [draftAssignee, setDraftAssignee] = useState<Record<string, string>>(
    () => {
      const map: Record<string, string> = {};
      for (const task of initialDetail.tasks) {
        map[task.id] =
          task.assignment?.assignee_id ?? initialDetail.process_manager_id ?? "";
      }
      return map;
    },
  );

  const canAssign = canManageAssignments(user.activeRole);
  const processManager = members.find(
    (m) => m.user_id === detail.process_manager_id,
  );

  const taskTitle = (id: string) =>
    detail.tasks.find((t) => t.id === id)?.title ?? "Task";

  async function handleSaveTargetDate(taskId: string) {
    const value = draftTargetDate[taskId] ?? "";
    setPendingTaskId(taskId);
    try {
      const planned_end_at = dateInputToPlannedEndAt(value);
      const updated = await updateInstanceTaskTargetDate(detail.id, taskId, {
        planned_end_at,
      });
      setDetail((d) => ({
        ...d,
        tasks: d.tasks.map((t) =>
          t.id === taskId ? { ...t, planned_end_at: updated.planned_end_at } : t,
        ),
      }));
      toast.success("Target date updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update date");
    } finally {
      setPendingTaskId(null);
    }
  }

  async function handleSaveAssignee(taskId: string) {
    const assigneeId = draftAssignee[taskId];
    if (!assigneeId) {
      return;
    }
    setPendingTaskId(taskId);
    try {
      const assignment = await assignInstanceTask(detail.id, taskId, {
        assignee_id: assigneeId,
      });
      setDetail((d) => ({
        ...d,
        tasks: d.tasks.map((t) =>
          t.id === taskId ? { ...t, assignment } : t,
        ),
      }));
      toast.success("Assignee updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to assign");
    } finally {
      setPendingTaskId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/processes/instances"
          className="text-muted-foreground hover:text-foreground text-sm"
        >
          ← Back to instances
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{detail.name}</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {detail.template_name ?? "Template"}
          {detail.version_number != null ? ` · v${detail.version_number}` : ""}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary" className="capitalize">
          {detail.status}
        </Badge>
        <Badge variant="outline">{detail.tasks.length} tasks</Badge>
        <Badge variant="outline">
          {detail.task_dependencies.length} dependencies
        </Badge>
        {processManager ? (
          <Badge variant="outline">
            Manager: {processManager.full_name ?? processManager.email}
          </Badge>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tasks</CardTitle>
          <CardDescription>
            Assignees see work in My Tasks and can Start/Complete when the task
            is ready or in progress.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Target date</TableHead>
                {canAssign ? (
                  <TableHead className="text-right">Actions</TableHead>
                ) : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.tasks.map((task) => {
                const assigneeLabel = task.assignment
                  ? task.assignment.assignee_name?.trim() ||
                    task.assignment.assignee_email
                  : "Unassigned";
                return (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">{task.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {task.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {canAssign ? (
                        <MemberSelect
                          id={`assignee-${task.id}`}
                          members={members}
                          value={draftAssignee[task.id] ?? ""}
                          onChange={(id) =>
                            setDraftAssignee((prev) => ({
                              ...prev,
                              [task.id]: id,
                            }))
                          }
                        />
                      ) : (
                        assigneeLabel
                      )}
                    </TableCell>
                    <TableCell className="text-sm">
                      {canAssign ? (
                        <Input
                          type="date"
                          className="h-8 w-[11rem]"
                          value={draftTargetDate[task.id] ?? ""}
                          onChange={(e) =>
                            setDraftTargetDate((prev) => ({
                              ...prev,
                              [task.id]: e.target.value,
                            }))
                          }
                        />
                      ) : (
                        formatTargetDate(task.planned_end_at)
                      )}
                    </TableCell>
                    {canAssign ? (
                      <TableCell className="space-x-2 text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={
                            pendingTaskId === task.id ||
                            !draftAssignee[task.id] ||
                            draftAssignee[task.id] ===
                              task.assignment?.assignee_id
                          }
                          onClick={() => void handleSaveAssignee(task.id)}
                        >
                          Save assignee
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={
                            pendingTaskId === task.id ||
                            (draftTargetDate[task.id] ?? "") ===
                              toDateInputValue(task.planned_end_at)
                          }
                          onClick={() => void handleSaveTargetDate(task.id)}
                        >
                          Save date
                        </Button>
                      </TableCell>
                    ) : null}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {detail.task_dependencies.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Dependencies</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {detail.task_dependencies.map((dep) => (
                <li key={dep.id}>
                  <span className="font-medium">
                    {taskTitle(dep.predecessor_task_id)}
                  </span>
                  <span className="text-muted-foreground"> → </span>
                  <span className="font-medium">
                    {taskTitle(dep.successor_task_id)}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}