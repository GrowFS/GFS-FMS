import { AcceptInviteClient } from "@/app/(auth)/invite/accept/AcceptInviteClient";
import { getSessionUser } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

type AcceptInvitePageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function AcceptInvitePage({
  searchParams,
}: AcceptInvitePageProps) {
  const { token = "" } = await searchParams;
  const user = await getSessionUser();
  const loginNext = `/invite/accept?token=${encodeURIComponent(token)}`;
  const loginHref = `/login?next=${encodeURIComponent(loginNext)}`;

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center p-4">
      <AcceptInviteClient user={user} token={token} loginHref={loginHref} />
    </div>
  );
}