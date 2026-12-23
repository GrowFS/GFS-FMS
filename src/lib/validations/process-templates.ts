import { z } from "zod";

export const createProcessTemplateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(200),
  description: z.string().max(2000).optional().nullable(),
});

export const createProcessTemplateTaskSchema = z.object({
  title: z.string().min(1, "Task title is required").max(300),
  description: z.string().max(2000).optional().nullable(),
  sort_order: z.number().int().min(0).optional(),
  default_assignee_id: z.string().uuid().nullable().optional(),
  default_target_days: z.number().int().min(0).max(3650).nullable().optional(),
});

export const updateProcessTemplateTaskSchema = z.object({
  default_assignee_id: z.string().uuid().nullable().optional(),
  default_target_days: z.number().int().min(0).max(3650).nullable().optional(),
});

export type CreateProcessTemplateInput = z.infer<typeof createProcessTemplateSchema>;
export type CreateProcessTemplateTaskInput = z.infer<
  typeof createProcessTemplateTaskSchema
>;
export type UpdateProcessTemplateTaskInput = z.infer<
  typeof updateProcessTemplateTaskSchema
>;
