import { z } from "zod";

export const createPlatformOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(48)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens"),
  founder_email: z.string().trim().email(),
});

export const updateActiveOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(120),
});

export type CreatePlatformOrganizationInput = z.infer<
  typeof createPlatformOrganizationSchema
>;
export type UpdateActiveOrganizationInput = z.infer<
  typeof updateActiveOrganizationSchema
>;