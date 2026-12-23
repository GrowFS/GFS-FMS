"use client";

import { useCallback, useState } from "react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatTargetDate } from "@/lib/format/target-date";
import { fetchMyTasks, updateMyTaskStatus } from "@/lib/api/my-tasks";
import type { MyTaskListItem } from "@/lib/server/my-tasks";
import type { SessionUser } from "@/types";

type MyTasksClientContentProps = {
  user: SessionUser;
  initialTasks: MyTaskListItem[];
};

export function MyTasksClientContent({
  user,
  initialTasks,
}: MyTasksClientContentProps) {
  const [tasks, setTasks] = useState<MyTaskListItem[]>(initialTasks);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const data = await fetchMyTasks();
      setTasks(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to refresh");
    }
  }, []);

  async function handleStatus(taskId: string, status: "in_progress" | "completed") {
    setPendingId(taskId);
    try {
      const updated = await updateMyTaskStatus(taskId, { status });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      toast.success(
        status === "in_progress" ? "Task started" : "Task completed",
      );
      await reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    } finally {
      setPendingId(null);
    }
  }

  if (!user.activeOrganizationId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select an organisation</CardTitle>
          <CardDescription>
            Your assigned tasks are scoped to the active organisation.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My tasks</h1>
        <p className="text-muted-foreground text-sm">
          Tasks assigned to you in the active organisation.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assigned work</CardTitle>
          <CardDescription>
            Start ready tasks, complete in-progress work. Completing a task can
            unlock downstream tasks.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No assignments yet. Launch a process instance (tasks assign to the
              process manager) or add assignments in a later release.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead>Process</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Target date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell>
                      <div className="font-medium">{task.title}</div>
                      {task.process_template_name ? (
                        <p className="text-muted-foreground text-xs">
                          {task.process_template_name}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-sm">
                      {task.process_instance_name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {task.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatTargetDate(task.planned_end_at)}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      {task.status === "ready" ? (
                        <Button
                          type="button"
                          size="sm"
                          disabled={pendingId === task.id}
                          onClick={() =>
                            void handleStatus(task.id, "in_progress")
                          }
                        >
                          Start
                        </Button>
                      ) : null}
                      {task.status === "in_progress" ? (
                        <Button
                          type="button"
                          size="sm"
                          disabled={pendingId === task.id}
                          onClick={() =>
                            void handleStatus(task.id, "completed")
                          }
                        >
                          Complete
                        </Button>
                      ) : null}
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