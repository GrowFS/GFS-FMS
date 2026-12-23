import { z } from "zod";

export const launchProcessInstanceSchema = z.object({
  process_template_version_id: z.string().uuid(),
  name: z.string().min(2).max(200),
  process_manager_id: z.string().uuid().optional().nullable(),
});

export type LaunchProcessInstanceInput = z.infer<typeof launchProcessInstanceSchema>;