import { redirect } from "next/navigation";

import { SignupForm } from "@/components/auth/signup-form";
import { getSessionUser } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const user = await getSessionUser();
  if (user) {
    redirect("/overview");
  }

  return <SignupForm />;
}
