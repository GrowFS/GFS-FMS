import { z } from "zod";

export const assignTaskSchema = z.object({
  assignee_id: z.string().uuid(),
});

export type AssignTaskInput = z.infer<typeof assignTaskSchema>;