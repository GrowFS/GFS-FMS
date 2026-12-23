import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { isPlatformConsoleOnlyUser } from "@/lib/auth/post-login-redirect";
import { requireAuth } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();
  if (isPlatformConsoleOnlyUser(user)) {
    redirect("/platform");
  }
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
