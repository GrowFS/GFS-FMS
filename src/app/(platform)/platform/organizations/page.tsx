export const dynamic = "force-dynamic";

import { PlatformOrganizationsClient } from "@/app/(platform)/platform/organizations/PlatformOrganizationsClient";
import { listPlatformOrganizationsServer } from "@/lib/server/organizations";

export default async function PlatformOrganizationsPage() {
  const initialOrganizations = await listPlatformOrganizationsServer();
  return (
    <PlatformOrganizationsClient initialOrganizations={initialOrganizations} />
  );
}