"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TemplateDependenciesCard } from "@/components/processes/template-dependencies-card";
import {
  addProcessTemplateTask,
  publishProcessTemplate,
  updateProcessTemplateTask,
} from "@/lib/api/process-templates";
import type {
  OrganizationMemberListItem,
  ProcessTemplateDetail,
  ProcessTemplateTask,
  SessionUser,
} from "@/types";

type ProcessTemplateBuilderClientProps = {
  user: SessionUser;
  initialDetail: ProcessTemplateDetail;
  members: OrganizationMemberListItem[];
};

function assigneeSummary(task: ProcessTemplateTask): string {
  if (task.default_assignee_name?.trim()) {
    return task.default_assignee_name;
  }
  if (task.default_assignee_email) {
    return task.default_assignee_email;
  }
  return "Process manager on launch";
}

export function ProcessTemplateBuilderClient({
  user,
  initialDetail,
  members,
}: ProcessTemplateBuilderClientProps) {
  const router = useRouter();
  const [detail, setDetail] = useState(initialDetail);
  const [title, setTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [addAssigneeId, setAddAssigneeId] = useState("");
  const [addTargetDays, setAddTargetDays] = useState("");
  const [pending, setPending] = useState(false);
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);
  const [draftByTask, setDraftByTask] = useState<
    Record<string, { assigneeId: string; targetDays: string }>
  >(() => {
    const map: Record<string, { assigneeId: string; targetDays: string }> = {};
    for (const task of initialDetail.draft_tasks) {
      map[task.id] = {
        assigneeId: task.default_assignee_id ?? "",
        targetDays:
          task.default_target_days != null
            ? String(task.default_target_days)
            : "",
      };
    }
    return map;
  });

  const canEdit = user.activeRole === "org_admin";
  const draftVersion = detail.versions.find((v) => v.status === "draft");

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit) return;
    setPending(true);
    try {
      const targetDaysParsed = addTargetDays.trim()
        ? Number.parseInt(addTargetDays, 10)
        : null;
      const task = await addProcessTemplateTask(detail.id, {
        title: title.trim(),
        description: taskDescription.trim() || null,
        default_assignee_id: addAssigneeId || null,
        default_target_days:
          targetDaysParsed != null && !Number.isNaN(targetDaysParsed)
            ? targetDaysParsed
            : null,
      });
      setDetail((d) => ({
        ...d,
        draft_tasks: [...d.draft_tasks, task],
      }));
      setDraftByTask((prev) => ({
        ...prev,
        [task.id]: {
          assigneeId: task.default_assignee_id ?? "",
          targetDays:
            task.default_target_days != null
              ? String(task.default_target_days)
              : "",
        },
      }));
      setTitle("");
      setTaskDescription("");
      setAddAssigneeId("");
      setAddTargetDays("");
      toast.success("Task added to draft");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add task");
    } finally {
      setPending(false);
    }
  }

  async function handleSaveTaskDefaults(taskId: string) {
    const draft = draftByTask[taskId];
    if (!draft) return;
    const targetDaysParsed = draft.targetDays.trim()
      ? Number.parseInt(draft.targetDays, 10)
      : null;
    setPendingTaskId(taskId);
    try {
      const updated = await updateProcessTemplateTask(detail.id, taskId, {
        default_assignee_id: draft.assigneeId || null,
        default_target_days:
          targetDaysParsed != null && !Number.isNaN(targetDaysParsed)
            ? targetDaysParsed
            : null,
      });
      setDetail((d) => ({
        ...d,
        draft_tasks: d.draft_tasks.map((t) => (t.id === taskId ? updated : t)),
      }));
      toast.success("Task defaults saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setPendingTaskId(null);
    }
  }

  async function handlePublish() {
    if (!canEdit) return;
    setPending(true);
    try {
      await publishProcessTemplate(detail.id);
      toast.success("Version published. New draft created.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to publish");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/processes"
            className="text-muted-foreground hover:text-foreground text-sm"
          >
            ← Back to templates
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{detail.name}</h1>
          {detail.description ? (
            <p className="text-muted-foreground mt-1 text-sm">{detail.description}</p>
          ) : null}
        </div>
        {canEdit && draftVersion ? (
          <Button
            type="button"
            disabled={pending || detail.draft_tasks.length === 0}
            onClick={() => void handlePublish()}
          >
            Publish draft v{draftVersion.version_number}
          </Button>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Draft tasks
            {draftVersion ? (
              <Badge variant="outline">v{draftVersion.version_number} draft</Badge>
            ) : (
              <Badge variant="secondary">No draft</Badge>
            )}
          </CardTitle>
          <CardDescription>
            Set default assignee and target date (days from process launch) per task.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {detail.draft_tasks.length === 0 ? (
            <p className="text-muted-foreground text-sm">No tasks in this draft yet.</p>
          ) : (
            <ul className="space-y-4">
              {detail.draft_tasks.map((task) => {
                const draft = draftByTask[task.id] ?? {
                  assigneeId: "",
                  targetDays: "",
                };
                return (
                  <li
                    key={task.id}
                    className="rounded-lg border p-4 space-y-3 text-sm"
                  >
                    <div>
                      <span className="font-medium">{task.title}</span>
                      {task.description ? (
                        <p className="text-muted-foreground text-xs">
                          {task.description}
                        </p>
                      ) : null}
                      <p className="text-muted-foreground mt-1 text-xs">
                        Saved: {assigneeSummary(task)}
                        {task.default_target_days != null
                          ? ` · target +${task.default_target_days}d from launch`
                          : ""}
                      </p>
                    </div>
                    {canEdit ? (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
                        <div className="space-y-1">
                          <Label htmlFor={`assignee-${task.id}`}>Default assignee</Label>
                          <MemberSelect
                            id={`assignee-${task.id}`}
                            members={members}
                            value={draft.assigneeId}
                            allowEmpty
                            onChange={(id) =>
                              setDraftByTask((prev) => ({
                                ...prev,
                                [task.id]: { ...draft, assigneeId: id },
                              }))
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor={`target-${task.id}`}>
                            Target (days from launch)
                          </Label>
                          <Input
                            id={`target-${task.id}`}
                            type="number"
                            min={0}
                            placeholder="e.g. 7"
                            value={draft.targetDays}
                            onChange={(e) =>
                              setDraftByTask((prev) => ({
                                ...prev,
                                [task.id]: {
                                  ...draft,
                                  targetDays: e.target.value,
                                },
                              }))
                            }
                          />
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={pendingTaskId === task.id}
                          onClick={() => void handleSaveTaskDefaults(task.id)}
                        >
                          Save defaults
                        </Button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}

          {canEdit && draftVersion ? (
            <form onSubmit={handleAddTask} className="border-t pt-6 space-y-4">
              <h3 className="text-sm font-medium">Add task</h3>
              <div className="space-y-2">
                <Label htmlFor="task-title">Title</Label>
                <Input
                  id="task-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-desc">Description</Label>
                <Textarea
                  id="task-desc"
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  rows={2}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="add-assignee">Default assignee</Label>
                  <MemberSelect
                    id="add-assignee"
                    members={members}
                    value={addAssigneeId}
                    allowEmpty
                    onChange={setAddAssigneeId}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-target-days">Target (days from launch)</Label>
                  <Input
                    id="add-target-days"
                    type="number"
                    min={0}
                    value={addTargetDays}
                    onChange={(e) => setAddTargetDays(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Add task"}
              </Button>
            </form>
          ) : null}
        </CardContent>
      </Card>

      {draftVersion ? (
        <TemplateDependenciesCard
          templateId={detail.id}
          canEdit={canEdit}
          draftTasks={detail.draft_tasks}
          dependencies={detail.draft_dependencies}
          onChange={(draft_dependencies) =>
            setDetail((d) => ({ ...d, draft_dependencies }))
          }
        />
      ) : null}
    </div>
  );
}