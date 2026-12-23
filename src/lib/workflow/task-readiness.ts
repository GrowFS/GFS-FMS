import type { DagEdge } from "@/lib/dag/detect-cycle";

export type TaskReadinessInput = {
  taskId: string;
  dependencies: DagEdge[];
};

/**
 * Tasks with no predecessors are ready; others start pending (blocked by upstream).
 */
export function computeInitialTaskStatus(
  taskIds: string[],
  templateDependencies: DagEdge[],
  templateToRuntimeTaskId: Map<string, string>,
): Map<string, "ready" | "pending"> {
  const runtimeEdges: DagEdge[] = templateDependencies.map((d) => ({
    predecessor_task_id:
      templateToRuntimeTaskId.get(d.predecessor_task_id) ?? d.predecessor_task_id,
    successor_task_id:
      templateToRuntimeTaskId.get(d.successor_task_id) ?? d.successor_task_id,
  }));

  const hasPredecessor = new Set<string>();
  for (const edge of runtimeEdges) {
    hasPredecessor.add(edge.successor_task_id);
  }

  const result = new Map<string, "ready" | "pending">();
  for (const taskId of taskIds) {
    result.set(taskId, hasPredecessor.has(taskId) ? "pending" : "ready");
  }
  return result;
}