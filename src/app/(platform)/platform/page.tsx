export const dynamic = "force-dynamic";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listPlatformAdminsServer } from "@/lib/server/platform-admins";
import { listPlatformOrganizationsServer } from "@/lib/server/organizations";

export default async function PlatformOverviewPage() {
  const [organizations, admins] = await Promise.all([
    listPlatformOrganizationsServer(),
    listPlatformAdminsServer(),
  ]);

  const activeOrgs = organizations.filter((o) => o.is_active).length;
  const totalMembers = organizations.reduce((sum, o) => sum + o.member_count, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Platform overview
          </h1>
          <p className="text-muted-foreground text-sm">
            Operator console for all FMS tenants. You do not need to join an
            organisation to use this area.
          </p>
        </div>
        <Link
          href="/platform/organizations"
          className="bg-primary text-primary-foreground hover:bg-primary/80 inline-flex h-8 items-center rounded-lg px-2.5 text-sm font-medium"
        >
          Manage organisations
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Organisations</CardDescription>
            <CardTitle className="text-3xl">{organizations.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            {activeOrgs} active
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active members</CardDescription>
            <CardTitle className="text-3xl">{totalMembers}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            Across all tenants
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Platform operators</CardDescription>
            <CardTitle className="text-3xl">{admins.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href="/platform/admins"
              className="text-primary text-xs hover:underline"
            >
              Manage admins
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent organisations</CardTitle>
          <CardDescription>Latest tenants on the platform.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {organizations.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No organisations yet.{" "}
              <Link href="/platform/organizations" className="text-primary underline">
                Create the first one
              </Link>
              .
            </p>
          ) : (
            organizations.slice(0, 5).map((org) => (
              <div
                key={org.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <Link
                    href={`/platform/organizations/${org.id}`}
                    className="font-medium hover:underline"
                  >
                    {org.name}
                  </Link>
                  <p className="text-muted-foreground font-mono text-xs">
                    {org.slug}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">
                    {org.member_count} members
                  </span>
                  <Badge variant={org.is_active ? "default" : "secondary"}>
                    {org.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}