import { z } from "zod";

import { ORGANIZATION_ROLES } from "@/lib/constants/org-roles";

export const addOrganizationMemberSchema = z.object({
  email: z.string().trim().email(),
  role: z.enum(ORGANIZATION_ROLES),
});

export type AddOrganizationMemberInput = z.infer<
  typeof addOrganizationMemberSchema
>;

export const updateOrganizationMemberSchema = z.object({
  role: z.enum(ORGANIZATION_ROLES).optional(),
  department_id: z.string().uuid().nullable().optional(),
  is_active: z.boolean().optional(),
});

export type UpdateOrganizationMemberInput = z.infer<
  typeof updateOrganizationMemberSchema
>;