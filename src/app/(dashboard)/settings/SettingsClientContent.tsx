"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ORGANIZATION_ROLE_LABELS,
  type OrganizationRole,
} from "@/lib/constants/org-roles";
import {
  addOrganizationMember,
  fetchOrganizationMembers,
} from "@/lib/api/org-members-api";
import {
  createInvitation,
  fetchInvitations,
  revokeInvitation,
} from "@/lib/api/invitations";
import { updateActiveOrganization } from "@/lib/api/organization";
import type {
  Invitation,
  Organization,
  OrganizationMemberListItem,
  SessionUser,
} from "@/types";

type SettingsClientContentProps = {
  user: SessionUser;
  initialInvitations: Invitation[];
  initialMembers: OrganizationMemberListItem[];
  initialOrganization: Organization | null;
};

function RoleSelect({
  id,
  value,
  onChange,
}: {
  id: string;
  value: OrganizationRole;
  onChange: (role: OrganizationRole) => void;
}) {
  return (
    <select
      id={id}
      className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
      value={value}
      onChange={(e) => onChange(e.target.value as OrganizationRole)}
    >
      {(
        Object.entries(ORGANIZATION_ROLE_LABELS) as [OrganizationRole, string][]
      ).map(([roleValue, label]) => (
        <option key={roleValue} value={roleValue}>
          {label}
        </option>
      ))}
    </select>
  );
}

export function SettingsClientContent({
  user,
  initialInvitations,
  initialMembers,
  initialOrganization,
}: SettingsClientContentProps) {
  const [invitations, setInvitations] =
    useState<Invitation[]>(initialInvitations);
  const [members, setMembers] =
    useState<OrganizationMemberListItem[]>(initialMembers);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<OrganizationRole>("employee");
  const [addEmail, setAddEmail] = useState("");
  const [addRole, setAddRole] = useState<OrganizationRole>("employee");
  const [pending, setPending] = useState(false);
  const [lastInviteUrl, setLastInviteUrl] = useState<string | null>(null);
  const [orgName, setOrgName] = useState(initialOrganization?.name ?? "");
  const [orgPending, setOrgPending] = useState(false);

  const isOrgAdmin = user.activeRole === "org_admin";

  const reloadInvitations = useCallback(async () => {
    try {
      const data = await fetchInvitations();
      setInvitations(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to refresh invitations");
    }
  }, []);

  const reloadMembers = useCallback(async () => {
    try {
      const data = await fetchOrganizationMembers({ includeInactive: true });
      setMembers(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to refresh members");
    }
  }, []);

  if (!user.activeOrganizationId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select an organisation</CardTitle>
          <CardDescription>
            Organisation settings apply to the active workspace.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!isOrgAdmin) return;
    setPending(true);
    try {
      await addOrganizationMember({
        email: addEmail.trim(),
        role: addRole,
      });
      setAddEmail("");
      toast.success("Member added");
      await reloadMembers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add member");
    } finally {
      setPending(false);
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!isOrgAdmin) return;
    setPending(true);
    setLastInviteUrl(null);
    try {
      const created = await createInvitation({
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setLastInviteUrl(created.invite_url);
      setInviteEmail("");
      toast.success("Invitation created — copy the link for the invitee");
      await reloadInvitations();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to invite");
    } finally {
      setPending(false);
    }
  }

  async function handleSaveOrg(e: React.FormEvent) {
    e.preventDefault();
    if (!isOrgAdmin) return;
    setOrgPending(true);
    try {
      await updateActiveOrganization({ name: orgName.trim() });
      toast.success("Organisation updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setOrgPending(false);
    }
  }

  async function handleRevoke(id: string) {
    setPending(true);
    try {
      await revokeInvitation(id);
      toast.success("Invitation revoked");
      await reloadInvitations();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to revoke");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm">
          Members, roles, and invitations for the active organisation.
        </p>
      </div>

      {isOrgAdmin ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Organisation profile</CardTitle>
              <CardDescription>
                Display name for the active workspace. Slug:{" "}
                <code className="text-xs">
                  {initialOrganization?.slug ?? "—"}
                </code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSaveOrg}
                className="flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                <div className="grid flex-1 gap-2 max-w-md">
                  <Label htmlFor="org-name">Name</Label>
                  <Input
                    id="org-name"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    required
                    minLength={2}
                  />
                </div>
                <Button type="submit" disabled={orgPending}>
                  Save
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Add member</CardTitle>
              <CardDescription>
                Add an existing FMS user by email. They must have signed up at
                least once. For people without an account, use an invitation
                below.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleAddMember}
                className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end"
              >
                <div className="grid min-w-[200px] flex-1 gap-2">
                  <Label htmlFor="add-email">Email</Label>
                  <Input
                    id="add-email"
                    type="email"
                    value={addEmail}
                    onChange={(e) => setAddEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="grid min-w-[180px] gap-2">
                  <Label htmlFor="add-role">Role</Label>
                  <RoleSelect
                    id="add-role"
                    value={addRole}
                    onChange={setAddRole}
                  />
                </div>
                <Button type="submit" disabled={pending}>
                  Add member
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Members</CardTitle>
              <CardDescription>
                Manage roles and departments on the{" "}
                <Link
                  href="/employees"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Employees
                </Link>{" "}
                page.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {members.length === 0 ? (
                <p className="text-muted-foreground text-sm">No members yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map((m) => (
                      <TableRow
                        key={m.id}
                        className={!m.is_active ? "opacity-60" : undefined}
                      >
                        <TableCell className="font-medium">
                          {m.full_name ?? "—"}
                          {m.user_id === user.id ? (
                            <span className="text-muted-foreground ml-1 text-xs">
                              (you)
                            </span>
                          ) : null}
                        </TableCell>
                        <TableCell>{m.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {m.role.replaceAll("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>{m.department_name ?? "—"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={m.is_active ? "default" : "secondary"}
                          >
                            {m.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Invite member</CardTitle>
              <CardDescription>
                Optional: invitation link when they do not have an account yet
                (email delivery not configured).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleInvite}
                className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end"
              >
                <div className="grid min-w-[200px] flex-1 gap-2">
                  <Label htmlFor="invite-email">Email</Label>
                  <Input
                    id="invite-email"
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="grid min-w-[180px] gap-2">
                  <Label htmlFor="invite-role">Role</Label>
                  <RoleSelect
                    id="invite-role"
                    value={inviteRole}
                    onChange={setInviteRole}
                  />
                </div>
                <Button type="submit" disabled={pending} variant="secondary">
                  Create invitation
                </Button>
              </form>
              {lastInviteUrl ? (
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Input
                    readOnly
                    value={lastInviteUrl}
                    className="font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      void navigator.clipboard.writeText(lastInviteUrl);
                      toast.success("Copied");
                    }}
                  >
                    Copy link
                  </Button>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending invitations</CardTitle>
              <CardDescription>Not yet accepted; expire after 7 days.</CardDescription>
            </CardHeader>
            <CardContent>
              {invitations.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No pending invitations.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Expires</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invitations.map((inv) => (
                      <TableRow key={inv.id}>
                        <TableCell>{inv.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {inv.role.replaceAll("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {new Date(inv.expires_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={pending}
                            onClick={() => void handleRevoke(inv.id)}
                          >
                            Revoke
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Organisation settings</CardTitle>
            <CardDescription>
              Only organisation admins can manage members and invitations.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}