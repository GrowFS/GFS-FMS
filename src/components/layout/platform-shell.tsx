import { PlatformHeader } from "@/components/layout/platform-header";
import { PlatformSidebar } from "@/components/layout/platform-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import type { SessionUser } from "@/types";

type PlatformShellProps = {
  user: SessionUser;
  children: React.ReactNode;
};

export function PlatformShell({ user, children }: PlatformShellProps) {
  return (
    <SidebarProvider>
      <PlatformSidebar user={user} />
      <SidebarInset>
        <PlatformHeader user={user} />
        <main className="flex flex-1 flex-col gap-4 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}