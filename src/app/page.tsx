import { redirect } from "next/navigation";

import { resolveDefaultAppPath } from "@/lib/auth/post-login-redirect";
import { getSessionUser } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getSessionUser();
  redirect(user ? resolveDefaultAppPath(user) : "/login");
}
