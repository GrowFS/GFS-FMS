import { PlatformShell } from "@/components/layout/platform-shell";
import { requirePlatformAdmin } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default async function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePlatformAdmin();
  return <PlatformShell user={user}>{children}</PlatformShell>;
}