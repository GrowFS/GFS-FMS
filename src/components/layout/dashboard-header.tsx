"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { NotificationsNavButton } from "@/components/layout/notifications-nav-button";
import { OrgSwitcher } from "@/components/layout/org-switcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { signOut } from "@/lib/actions/auth";
import type { SessionUser } from "@/types";

function initials(name: string | null | undefined, email: string): string {
  if (name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

type DashboardHeaderProps = {
  user: SessionUser;
};

function handleSignOut(
  startTransition: ReturnType<typeof useTransition>[1],
  router: ReturnType<typeof useRouter>,
) {
  startTransition(async () => {
    const result = await signOut();
    if (result.error) {
      toast.error(result.error);
      return;
    }
    router.push("/login");
    router.refresh();
  });
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const displayName = user.profile?.full_name ?? user.email;

  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b px-3 backdrop-blur">
      <SidebarTrigger />
      <Separator orientation="vertical" className="mx-1 h-6" />
      <OrgSwitcher user={user} />
      <div className="flex-1" />
      <NotificationsNavButton />
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 outline-none hover:bg-muted"
        >
          <Avatar className="size-8">
            <AvatarFallback>
              {initials(user.profile?.full_name, user.email)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden items-center gap-2 sm:flex">
            <span className="max-w-[160px] truncate text-sm font-medium">
              {displayName}
            </span>
            {user.isPlatformAdmin ? (
              <Badge
                variant="secondary"
                className="hidden text-[10px] font-normal md:inline-flex"
              >
                Platform operator
              </Badge>
            ) : null}
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <div className="flex flex-col gap-1">
                <span>{displayName}</span>
                <span className="text-muted-foreground text-xs font-normal">
                  {user.email}
                </span>
                {user.isPlatformAdmin ? (
                  <Badge variant="secondary" className="w-fit text-[10px] font-normal">
                    Platform operator
                  </Badge>
                ) : null}
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              disabled={isPending}
              onClick={() => handleSignOut(startTransition, router)}
            >
              <LogOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
