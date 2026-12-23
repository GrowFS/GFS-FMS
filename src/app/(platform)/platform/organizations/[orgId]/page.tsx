export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPlatformOrganizationServer } from "@/lib/server/organizations";

type PageProps = {
  params: Promise<{ orgId: string }>;
};

export default async function PlatformOrganizationDetailPage({
  params,
}: PageProps) {
  const { orgId } = await params;
  const org = await getPlatformOrganizationServer(orgId);
  if (!org) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/platform/organizations"
          className="text-muted-foreground hover:text-foreground text-sm"
        >
          ← Organisations
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{org.name}</h1>
        <p className="text-muted-foreground mt-1 font-mono text-sm">{org.slug}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant={org.is_active ? "default" : "secondary"}>
          {org.is_active ? "Active" : "Inactive"}
        </Badge>
        <Badge variant="outline">{org.member_count} active members</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tenant details</CardTitle>
          <CardDescription>Read-only platform view.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Organisation ID</dt>
              <dd className="font-mono text-xs break-all">{org.id}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Created</dt>
              <dd>{new Date(org.created_at).toLocaleString()}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}