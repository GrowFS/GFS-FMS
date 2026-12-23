import { z } from "zod";

export const updateMyTaskStatusSchema = z.object({
  status: z.enum(["in_progress", "completed"]),
});

export type UpdateMyTaskStatusInput = z.infer<typeof updateMyTaskStatusSchema>;