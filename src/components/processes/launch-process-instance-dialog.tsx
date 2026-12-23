"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { MemberSelect } from "@/components/processes/member-select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchOrganizationMembers } from "@/lib/api/org-members-api";
import {
  fetchPublishedVersions,
  launchProcessInstance,
} from "@/lib/api/process-instances";
import type { OrganizationMemberListItem, PublishedTemplateVersion } from "@/types";

type LaunchProcessInstanceDialogProps = {
  currentUserId: string;
  onLaunched?: () => void;
};

export function LaunchProcessInstanceDialog({
  currentUserId,
  onLaunched,
}: LaunchProcessInstanceDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState<PublishedTemplateVersion[]>([]);
  const [members, setMembers] = useState<OrganizationMemberListItem[]>([]);
  const [versionId, setVersionId] = useState("");
  const [name, setName] = useState("");
  const [processManagerId, setProcessManagerId] = useState(currentUserId);
  const [pending, setPending] = useState(false);
  const [loadingVersions, setLoadingVersions] = useState(false);

  const loadVersions = useCallback(async () => {
    setLoadingVersions(true);
    try {
      const [data, memberList] = await Promise.all([
        fetchPublishedVersions(),
        fetchOrganizationMembers().catch(() => [] as OrganizationMemberListItem[]),
      ]);
      const eligible = data.filter((v) => v.task_count > 0);
      setVersions(eligible);
      setVersionId(eligible[0]?.id ?? "");
      setMembers(memberList);
      if (memberList.some((m) => m.user_id === currentUserId)) {
        setProcessManagerId(currentUserId);
      } else if (memberList[0]) {
        setProcessManagerId(memberList[0].user_id);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load versions");
    } finally {
      setLoadingVersions(false);
    }
  }, [currentUserId]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      void loadVersions();
    }
  }

  const selected = versions.find((v) => v.id === versionId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!versionId || !processManagerId) {
      return;
    }
    setPending(true);
    try {
      const detail = await launchProcessInstance({
        process_template_version_id: versionId,
        name: name.trim(),
        process_manager_id: processManagerId,
      });
      toast.success("Process instance launched");
      setOpen(false);
      setName("");
      onLaunched?.();
      router.push(`/processes/instances/${detail.id}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Launch failed");
    } finally {
      setPending(false);
    }
  }

  const selectClassName =
    "border-input bg-background flex h-8 w-full rounded-lg border px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button type="button">Launch process</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Launch process instance</DialogTitle>
            <DialogDescription>
              Copies tasks to runtime. All tasks are initially assigned to the
              process manager (My Tasks).
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-4">
            {loadingVersions ? (
              <p className="text-muted-foreground text-sm">Loading published versions…</p>
            ) : versions.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No published versions with tasks. Publish a template first.
              </p>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="version">Published version</Label>
                  <select
                    id="version"
                    className={selectClassName}
                    value={versionId}
                    onChange={(e) => {
                      setVersionId(e.target.value);
                      const v = versions.find((x) => x.id === e.target.value);
                      if (v && !name) {
                        setName(`${v.template_name} — run`);
                      }
                    }}
                    required
                  >
                    {versions.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.template_name} v{v.version_number} ({v.task_count} tasks)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instance-name">Instance name</Label>
                  <Input
                    id="instance-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      selected
                        ? `${selected.template_name} — run`
                        : "Instance name"
                    }
                    required
                    minLength={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="process-manager">Process manager</Label>
                  <MemberSelect
                    id="process-manager"
                    members={members}
                    value={processManagerId}
                    onChange={setProcessManagerId}
                    required
                  />
                  <p className="text-muted-foreground text-xs">
                    Receives all task assignments until you reassign per task on
                    the instance page.
                  </p>
                </div>
              </>
            )}
          </div>
          <DialogFooter className="mt-6">
            <Button
              type="submit"
              disabled={
                pending ||
                loadingVersions ||
                versions.length === 0 ||
                !processManagerId
              }
            >
              {pending ? "Launching…" : "Launch"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}