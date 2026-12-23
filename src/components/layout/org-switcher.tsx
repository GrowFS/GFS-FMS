"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setActiveOrganization } from "@/lib/actions/organization";
import type { SessionUser } from "@/types";

type OrgSwitcherProps = {
  user: SessionUser;
};

export function OrgSwitcher({ user }: OrgSwitcherProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const active =
    user.organizations.find(
      (o) => o.organization.id === user.activeOrganizationId,
    ) ?? user.organizations[0];

  if (user.organizations.length === 0) {
    return (
      <span className="text-muted-foreground text-sm">No organisation</span>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex h-8 max-w-[220px] items-center justify-between gap-2 rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
        disabled={isPending}
      >
        <span className="truncate">{active?.organization.name ?? "Workspace"}</span>
        <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[240px]">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Organisations</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {user.organizations.map(({ organization, membership }) => (
            <DropdownMenuItem
              key={organization.id}
              onClick={() => {
                startTransition(async () => {
                  const result = await setActiveOrganization(organization.id);
                  if (result.error) {
                    toast.error(result.error);
                    return;
                  }
                  router.refresh();
                });
              }}
            >
              <span className="flex flex-1 flex-col truncate">
                <span>{organization.name}</span>
                <span className="text-muted-foreground text-xs capitalize">
                  {membership.role.replace("_", " ")}
                </span>
              </span>
              {user.activeOrganizationId === organization.id ? (
                <Check className="size-4" />
              ) : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
