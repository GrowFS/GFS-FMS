export const dynamic = "force-dynamic";

import { NotificationsClientContent } from "@/app/(dashboard)/notifications/NotificationsClientContent";
import { requireAuth } from "@/lib/server/auth";
import { listNotificationsForUserServer } from "@/lib/server/notifications";
import { requireActiveOrganizationId } from "@/lib/server/organization-context";

export default async function NotificationsPage() {
  const user = await requireAuth();
  const orgId = requireActiveOrganizationId(user);
  const initialNotifications = await listNotificationsForUserServer(
    orgId,
    user.id,
  );

  return (
    <NotificationsClientContent
      user={user}
      initialNotifications={initialNotifications}
    />
  );
}