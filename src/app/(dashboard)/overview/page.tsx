import { PlaceholderPage } from "@/components/shared/placeholder-page";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAuth } from "@/lib/server/auth";

export default async function OverviewPage() {
  const user = await requireAuth();
  const activeOrg = user.organizations.find(
    (o) => o.organization.id === user.activeOrganizationId,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Welcome{user.profile?.full_name ? `, ${user.profile.full_name}` : ""}.
        </p>
      </div>

      {user.organizations.length === 0 ? (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40">
          <CardHeader>
            <CardTitle>No organisation yet</CardTitle>
            <CardDescription>
              Your account is active, but you are not a member of any organisation.
              Ask a platform admin to create your organisation, or an organisation
              admin to invite you from Settings. Accept the invitation link while
              signed in with the invited email.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{activeOrg?.organization.name ?? "Workspace"}</CardTitle>
            <CardDescription>
              Role:{" "}
              <span className="capitalize">
                {user.activeRole?.replaceAll("_", " ") ?? "—"}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            Process templates, execution, and analytics will appear here as modules
            are delivered.
          </CardContent>
        </Card>
      )}

      <PlaceholderPage
        title="Employee dashboard"
        description="High-level metrics and task summaries will be added in a future iteration."
      />
    </div>
  );
}
