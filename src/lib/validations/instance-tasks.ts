import { z } from "zod";

export const updateInstanceTaskSchema = z.object({
  planned_end_at: z
    .string()
    .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date")
    .nullable()
    .optional(),
});

export type UpdateInstanceTaskInput = z.infer<typeof updateInstanceTaskSchema>;