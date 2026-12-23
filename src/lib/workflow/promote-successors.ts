import type { Task, TaskDependency } from "@/types";

/**
 * Returns task ids that should become `ready` when predecessors complete (AND logic).
 */
export function computeTasksToPromote(
  tasks: Task[],
  dependencies: TaskDependency[],
  completedTaskId: string,
): string[] {
  const taskById = new Map(tasks.map((t) => [t.id, t]));
  const outgoing = dependencies.filter(
    (d) => d.predecessor_task_id === completedTaskId,
  );

  const toPromote: string[] = [];

  for (const edge of outgoing) {
    const successor = taskById.get(edge.successor_task_id);
    if (!successor || successor.status !== "pending") {
      continue;
    }

    const inbound = dependencies.filter(
      (d) => d.successor_task_id === successor.id,
    );

    const andEdges = inbound.filter((d) => d.logic_type === "and");
    const edgesToCheck = andEdges.length > 0 ? andEdges : inbound;

    const allPredecessorsComplete = edgesToCheck.every((d) => {
      const pred = taskById.get(d.predecessor_task_id);
      return pred?.status === "completed";
    });

    if (allPredecessorsComplete) {
      toPromote.push(successor.id);
    }
  }

  return toPromote;
}