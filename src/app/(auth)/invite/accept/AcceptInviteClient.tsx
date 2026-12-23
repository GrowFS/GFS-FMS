"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { acceptInvitation } from "@/lib/api/invitations";
import { setActiveOrganization } from "@/lib/actions/organization";
import type { SessionUser } from "@/types";

type AcceptInviteClientProps = {
  user: SessionUser | null;
  token: string;
  loginHref: string;
};

export function AcceptInviteClient({
  user,
  token,
  loginHref,
}: AcceptInviteClientProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [orgName, setOrgName] = useState<string | null>(null);

  if (!token) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Invalid link</CardTitle>
          <CardDescription>
            This invitation link is missing a token. Ask your admin for a new
            invite.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in to accept</CardTitle>
          <CardDescription>
            You need an FMS account using the same email address as the
            invitation.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Button type="button" nativeButton={false} render={<Link href={loginHref} />}>
            Sign in
          </Button>
          <Button type="button" variant="ghost" nativeButton={false} render={<Link href="/signup" />}>
            Create account
          </Button>
        </CardContent>
      </Card>
    );
  }

  async function handleAccept() {
    setPending(true);
    try {
      const result = await acceptInvitation(token);
      await setActiveOrganization(result.organization_id);
      setOrgName(result.organization_name);
      setDone(true);
      toast.success(`Joined ${result.organization_name}`);
      router.refresh();
      router.push("/overview");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not accept invitation");
    } finally {
      setPending(false);
    }
  }

  if (done && orgName) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome</CardTitle>
          <CardDescription>
            You joined {orgName}. Redirecting to your workspace…
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Accept invitation</CardTitle>
        <CardDescription>
          Signed in as {user.email}. Accept to join the organisation on this
          invitation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button type="button" disabled={pending} onClick={() => void handleAccept()}>
          Join organisation
        </Button>
      </CardContent>
    </Card>
  );
}