import { z } from "zod";

export const createTemplateDependencySchema = z.object({
  predecessor_task_id: z.string().uuid(),
  successor_task_id: z.string().uuid(),
  dependency_type: z
    .enum([
      "finish_to_start",
      "start_to_start",
      "finish_to_finish",
      "start_to_finish",
    ])
    .default("finish_to_start"),
  logic_type: z.enum(["and", "or"]).default("and"),
});

export type CreateTemplateDependencyInput = z.infer<
  typeof createTemplateDependencySchema
>;