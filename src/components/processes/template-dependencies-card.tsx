"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  createTemplateDependency,
  deleteTemplateDependency,
} from "@/lib/api/process-templates";
import type {
  ProcessTemplateDependency,
  ProcessTemplateTask,
} from "@/types";

type TemplateDependenciesCardProps = {
  templateId: string;
  canEdit: boolean;
  draftTasks: ProcessTemplateTask[];
  dependencies: ProcessTemplateDependency[];
  onChange: (deps: ProcessTemplateDependency[]) => void;
};

export function TemplateDependenciesCard({
  templateId,
  canEdit,
  draftTasks,
  dependencies,
  onChange,
}: TemplateDependenciesCardProps) {
  const [predecessorId, setPredecessorId] = useState("");
  const [successorId, setSuccessorId] = useState("");
  const [pending, setPending] = useState(false);

  const taskLabel = (id: string) =>
    draftTasks.find((t) => t.id === id)?.title ?? "Task";

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!predecessorId || !successorId) {
      return;
    }
    setPending(true);
    try {
      const dep = await createTemplateDependency(templateId, {
        predecessor_task_id: predecessorId,
        successor_task_id: successorId,
        dependency_type: "finish_to_start",
        logic_type: "and",
      });
      onChange([...dependencies, dep]);
      setPredecessorId("");
      setSuccessorId("");
      toast.success("Dependency added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add dependency");
    } finally {
      setPending(false);
    }
  }

  async function handleRemove(dependencyId: string) {
    setPending(true);
    try {
      await deleteTemplateDependency(templateId, dependencyId);
      onChange(dependencies.filter((d) => d.id !== dependencyId));
      toast.success("Dependency removed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove");
    } finally {
      setPending(false);
    }
  }

  const selectClassName =
    "border-input bg-background flex h-8 w-full rounded-lg border px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Task dependencies</CardTitle>
        <CardDescription>
          Predecessor must complete before successor can start (finish-to-start, AND).
          Cycles are rejected.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {dependencies.length === 0 ? (
          <p className="text-muted-foreground text-sm">No dependencies on this draft.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {dependencies.map((dep) => (
              <li
                key={dep.id}
                className="bg-muted/50 flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
              >
                <span>
                  <span className="font-medium">{taskLabel(dep.predecessor_task_id)}</span>
                  <span className="text-muted-foreground"> → </span>
                  <span className="font-medium">{taskLabel(dep.successor_task_id)}</span>
                </span>
                {canEdit ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={pending}
                    aria-label="Remove dependency"
                    onClick={() => void handleRemove(dep.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {canEdit && draftTasks.length >= 2 ? (
          <form
            onSubmit={handleAdd}
            className="border-t pt-4 space-y-3"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pred-task">Predecessor (must finish first)</Label>
                <select
                  id="pred-task"
                  className={selectClassName}
                  value={predecessorId}
                  onChange={(e) => setPredecessorId(e.target.value)}
                  required
                >
                  <option value="">Select task…</option>
                  {draftTasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="succ-task">Successor (waits)</Label>
                <select
                  id="succ-task"
                  className={selectClassName}
                  value={successorId}
                  onChange={(e) => setSuccessorId(e.target.value)}
                  required
                >
                  <option value="">Select task…</option>
                  {draftTasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Button type="submit" disabled={pending}>
              {pending ? "Adding…" : "Add dependency"}
            </Button>
          </form>
        ) : canEdit ? (
          <p className="text-muted-foreground text-sm border-t pt-4">
            Add at least two tasks to define dependencies.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}