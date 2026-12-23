import { z } from "zod";

import { ORGANIZATION_ROLES } from "@/lib/constants/org-roles";

const inviteRoleSchema = z.enum(ORGANIZATION_ROLES);

export const createInvitationSchema = z.object({
  email: z.string().trim().email(),
  role: inviteRoleSchema,
});

export const acceptInvitationSchema = z.object({
  token: z.string().trim().min(16),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;