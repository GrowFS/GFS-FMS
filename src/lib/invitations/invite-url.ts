import { env } from "@/env";

export function buildInvitationAcceptUrl(token: string): string {
  const base = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const params = new URLSearchParams({ token });
  return `${base}/invite/accept?${params.toString()}`;
}