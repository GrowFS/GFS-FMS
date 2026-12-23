export const dynamic = "force-dynamic";

import { PlatformAdminsClient } from "@/app/(platform)/platform/admins/PlatformAdminsClient";
import { requirePlatformAdmin } from "@/lib/server/auth";
import { listPlatformAdminsServer } from "@/lib/server/platform-admins";

export default async function PlatformAdminsPage() {
  const user = await requirePlatformAdmin();
  const initialAdmins = await listPlatformAdminsServer();
  return <PlatformAdminsClient user={user} initialAdmins={initialAdmins} />;
}