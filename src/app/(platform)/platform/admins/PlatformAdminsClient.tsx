"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  fetchPlatformAdmins,
  grantPlatformAdmin,
  revokePlatformAdmin,
} from "@/lib/api/platform-admins-api";
import type { PlatformAdminListItem, SessionUser } from "@/types";

type PlatformAdminsClientProps = {
  user: SessionUser;
  initialAdmins: PlatformAdminListItem[];
};

export function PlatformAdminsClient({
  user,
  initialAdmins,
}: PlatformAdminsClientProps) {
  const [admins, setAdmins] = useState(initialAdmins);
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const data = await fetchPlatformAdmins();
    setAdmins(data);
  }, []);

  async function handleGrant(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      await grantPlatformAdmin({ email: email.trim() });
      setEmail("");
      toast.success("Platform admin added");
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add");
    } finally {
      setPending(false);
    }
  }

  async function handleRevoke(userId: string) {
    setPendingUserId(userId);
    try {
      await revokePlatformAdmin(userId);
      toast.success("Access revoked");
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to revoke");
    } finally {
      setPendingUserId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform admins</h1>
        <p className="text-muted-foreground text-sm">
          Users who can access this operator console and create organisations.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add operator</CardTitle>
          <CardDescription>
            The user must already have an FMS account (same email as sign-up).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleGrant}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="grid min-w-[240px] flex-1 gap-2">
              <Label htmlFor="admin-email">Email</Label>
              <Input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={pending}>
              Grant access
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Operators</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Since</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {admins.map((admin) => (
                <TableRow key={admin.user_id}>
                  <TableCell>{admin.full_name ?? "—"}</TableCell>
                  <TableCell>{admin.email}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(admin.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {admin.user_id === user.id ? (
                      <span className="text-muted-foreground text-xs">You</span>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={pendingUserId === admin.user_id}
                        onClick={() => void handleRevoke(admin.user_id)}
                      >
                        Revoke
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}