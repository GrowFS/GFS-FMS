"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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

type PlatformHeaderProps = {
  user: SessionUser;
};

export function PlatformHeader({ user }: PlatformHeaderProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const displayName = user.profile?.full_name ?? user.email;

  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b px-3 backdrop-blur">
      <SidebarTrigger />
      <Separator orientation="vertical" className="mx-1 h-6" />
      <Badge variant="secondary" className="font-normal">
        Platform console
      </Badge>
      <div className="flex-1" />
      {user.organizations.length > 0 ? (
        <Link
          href="/overview"
          className="border-border bg-background hover:bg-muted inline-flex h-7 items-center rounded-[min(var(--radius-md),12px)] border px-2.5 text-[0.8rem] font-medium"
        >
          Organisation workspace
        </Link>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 outline-none hover:bg-muted"
        >
          <Avatar className="size-8">
            <AvatarFallback>
              {initials(user.profile?.full_name, user.email)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-[160px] truncate text-sm font-medium sm:inline">
            {displayName}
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
                <Badge variant="secondary" className="w-fit text-[10px] font-normal">
                  Platform operator
                </Badge>
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              disabled={isPending}
              onClick={() => {
                startTransition(async () => {
                  const result = await signOut();
                  if (result.error) {
                    toast.error(result.error);
                    return;
                  }
                  router.push("/login");
                  router.refresh();
                });
              }}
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