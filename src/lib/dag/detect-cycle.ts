export type DagEdge = {
  predecessor_task_id: string;
  successor_task_id: string;
};

/**
 * Returns true if adding predecessor → successor would create a directed cycle.
 */
export function wouldCreateCycle(
  existingEdges: DagEdge[],
  predecessorTaskId: string,
  successorTaskId: string,
): boolean {
  if (predecessorTaskId === successorTaskId) {
    return true;
  }

  const adjacency = new Map<string, string[]>();

  for (const edge of existingEdges) {
    const next = adjacency.get(edge.predecessor_task_id) ?? [];
    next.push(edge.successor_task_id);
    adjacency.set(edge.predecessor_task_id, next);
  }

  const nextFromPred = adjacency.get(predecessorTaskId) ?? [];
  nextFromPred.push(successorTaskId);
  adjacency.set(predecessorTaskId, nextFromPred);

  const visited = new Set<string>();
  const stack = [successorTaskId];

  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) {
      continue;
    }
    if (node === predecessorTaskId) {
      return true;
    }
    if (visited.has(node)) {
      continue;
    }
    visited.add(node);
    for (const child of adjacency.get(node) ?? []) {
      stack.push(child);
    }
  }

  return false;
}