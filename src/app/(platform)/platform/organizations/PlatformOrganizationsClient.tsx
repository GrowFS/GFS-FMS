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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  createPlatformOrganization,
  fetchPlatformOrganizations,
} from "@/lib/api/platform-organizations";
import { slugifyOrganizationName } from "@/lib/utils/slug";
import type { PlatformOrganizationListItem } from "@/types";

type PlatformOrganizationsClientProps = {
  initialOrganizations: PlatformOrganizationListItem[];
};

export function PlatformOrganizationsClient({
  initialOrganizations,
}: PlatformOrganizationsClientProps) {
  const [organizations, setOrganizations] =
    useState<PlatformOrganizationListItem[]>(initialOrganizations);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [founderEmail, setFounderEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [lastInviteUrl, setLastInviteUrl] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const data = await fetchPlatformOrganizations();
      setOrganizations(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to refresh");
    }
  }, []);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) {
      setSlug(slugifyOrganizationName(value));
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setLastInviteUrl(null);
    try {
      const result = await createPlatformOrganization({
        name: name.trim(),
        slug: slug.trim(),
        founder_email: founderEmail.trim(),
      });
      toast.success(`Organisation “${result.organization.name}” created`);
      if (result.founder.kind === "invitation_sent") {
        setLastInviteUrl(result.founder.invitation.invite_url);
        toast.message("Founder invitation link generated — copy it below");
      } else {
        toast.message("Founder added as organisation admin");
      }
      setOpen(false);
      setName("");
      setSlug("");
      setSlugTouched(false);
      setFounderEmail("");
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Organisations</h1>
          <p className="text-muted-foreground text-sm">
            Create tenants and bootstrap the first organisation admin.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger>
            <Button type="button">New organisation</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <form onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>Create organisation</DialogTitle>
                <DialogDescription>
                  If the founder already has an FMS account, they are added as
                  org admin. Otherwise an invitation link is created.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="org-name">Name</Label>
                  <Input
                    id="org-name"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="org-slug">Slug</Label>
                  <Input
                    id="org-slug"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    required
                    pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="founder-email">Founder email</Label>
                  <Input
                    id="founder-email"
                    type="email"
                    value={founderEmail}
                    onChange={(e) => setFounderEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={pending}>
                  Create
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {lastInviteUrl ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Founder invitation link</CardTitle>
            <CardDescription>
              Share this link with the founder (valid 7 days). Email delivery is
              not wired yet.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input readOnly value={lastInviteUrl} className="font-mono text-xs" />
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                void navigator.clipboard.writeText(lastInviteUrl);
                toast.success("Copied");
              }}
            >
              Copy
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>All tenants</CardTitle>
          <CardDescription>Platform-wide organisation directory.</CardDescription>
        </CardHeader>
        <CardContent>
          {organizations.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No organisations yet. Create one to get started.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Members</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {organizations.map((org) => (
                  <TableRow key={org.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/platform/organizations/${org.id}`}
                        className="text-primary hover:underline"
                      >
                        {org.name}
                      </Link>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{org.slug}</TableCell>
                    <TableCell>{org.member_count}</TableCell>
                    <TableCell>
                      <Badge variant={org.is_active ? "default" : "secondary"}>
                        {org.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}