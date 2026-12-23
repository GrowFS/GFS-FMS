import { z } from "zod";

export const grantPlatformAdminSchema = z.object({
  email: z.string().trim().email(),
});

export type GrantPlatformAdminInput = z.infer<typeof grantPlatformAdminSchema>;