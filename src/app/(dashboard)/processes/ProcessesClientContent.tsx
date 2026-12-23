"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { CreateProcessTemplateDialog } from "@/components/processes/create-process-template-dialog";
import { ProcessesNav } from "@/components/processes/processes-nav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchProcessTemplates } from "@/lib/api/process-templates";
import type { ProcessTemplateListItem, SessionUser } from "@/types";

type ProcessesClientContentProps = {
  user: SessionUser;
  initialTemplates: ProcessTemplateListItem[];
};

export function ProcessesClientContent({
  user,
  initialTemplates,
}: ProcessesClientContentProps) {
  const [templates, setTemplates] =
    useState<ProcessTemplateListItem[]>(initialTemplates);

  const reload = useCallback(async () => {
    try {
      const data = await fetchProcessTemplates();
      setTemplates(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load templates");
    }
  }, []);

  const canCreate = user.activeRole === "org_admin" && user.activeOrganizationId;

  if (!user.activeOrganizationId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Select an organisation</CardTitle>
          <CardDescription>
            Process templates belong to an organisation. Choose one in the header.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <ProcessesNav />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Process templates</h1>
          <p className="text-muted-foreground text-sm">
            Define reusable workflows. Publish a version before launching instances.
          </p>
        </div>
        {canCreate ? <CreateProcessTemplateDialog onCreated={() => void reload()} /> : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Templates</CardTitle>
          <CardDescription>
            {canCreate
              ? "Create a template, add tasks in the builder, then publish."
              : "Only organisation admins can create templates."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {templates.length === 0 ? (
            <p className="text-muted-foreground text-sm">No templates yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Latest version</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">
                      <div>{t.name}</div>
                      {t.description ? (
                        <p className="text-muted-foreground mt-0.5 text-xs line-clamp-1">
                          {t.description}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      {t.latest_version
                        ? `v${t.latest_version.version_number}`
                        : "—"}
                    </TableCell>
                    <TableCell>
                      {t.latest_version ? (
                        <Badge variant="secondary" className="capitalize">
                          {t.latest_version.status}
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/processes/${t.id}`}>
                        <Button variant="outline" size="sm" type="button">
                          Open builder
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
