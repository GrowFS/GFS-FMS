import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getSessionUser } from "@/lib/server/auth";
import { sanitizeRedirectPath } from "@/lib/utils/safe-redirect";

export const dynamic = "force-dynamic";

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  const redirectTo = sanitizeRedirectPath(next);
  const user = await getSessionUser();
  if (user) {
    redirect(redirectTo);
  }

  return <LoginForm redirectTo={redirectTo} />;
}
