import { listDraftTemplateDependenciesServer } from "@/lib/server/template-dependencies";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { UpdateProcessTemplateTaskInput } from "@/lib/validations/process-templates";
import type {
  ProcessTemplate,
  ProcessTemplateCreate,
  ProcessTemplateDetail,
  ProcessTemplateListItem,
  ProcessTemplateTask,
  ProcessTemplateTaskCreate,
  ProcessTemplateVersion,
} from "@/types";

type TemplateTaskRow = {
  id: string;
  organization_id: string;
  process_template_version_id: string;
  title: string;
  description: string | null;
  sort_order: number;
  estimated_effort_hours: number | null;
  default_duration_days: number | null;
  default_assignee_id?: string | null;
  default_target_days?: number | null;
  created_at: string;
  updated_at: string;
};

async function enrichTemplateTasks(
  rows: TemplateTaskRow[],
): Promise<ProcessTemplateTask[]> {
  const assigneeIds = [
    ...new Set(
      rows
        .map((r) => r.default_assignee_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const profileById = new Map<
    string,
    { full_name: string | null; email: string }
  >();
  if (assigneeIds.length > 0) {
    const admin = createAdminClient();
    const { data: profiles } = await admin
      .from("profiles")
      .select("id, email, full_name")
      .in("id", assigneeIds);
    for (const p of profiles ?? []) {
      profileById.set(p.id, { full_name: p.full_name, email: p.email });
    }
  }
  return rows.map((row) => {
    const profile = row.default_assignee_id
      ? profileById.get(row.default_assignee_id)
      : undefined;
    return {
      ...row,
      default_assignee_id: row.default_assignee_id ?? null,
      default_target_days: row.default_target_days ?? null,
      default_assignee_name: profile?.full_name ?? null,
      default_assignee_email: profile?.email ?? null,
    } as ProcessTemplateTask;
  });
}

async function assertAssigneeInOrg(
  organizationId: string,
  assigneeId: string,
): Promise<void> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("organization_members")
    .select("id")
    .eq("organization_id", organizationId)
    .eq("user_id", assigneeId)
    .eq("is_active", true)
    .maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    throw new Error("Assignee must be an active member of the organisation");
  }
}

function mapListItem(
  template: ProcessTemplate,
  versions: ProcessTemplateVersion[] | null,
): ProcessTemplateListItem {
  const sorted = [...(versions ?? [])].sort(
    (a, b) => b.version_number - a.version_number,
  );
  const latest = sorted[0] ?? null;
  const draft = sorted.find((v) => v.status === "draft") ?? null;
  return {
    ...template,
    latest_version: latest
      ? {
          id: latest.id,
          version_number: latest.version_number,
          status: latest.status,
          published_at: latest.published_at,
        }
      : null,
    draft_version: draft
      ? { id: draft.id, version_number: draft.version_number }
      : null,
  };
}

export async function listProcessTemplatesServer(
  organizationId: string,
): Promise<ProcessTemplateListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("process_templates")
    .select(
      "*, versions:process_template_versions(id, version_number, status, published_at, created_at)",
    )
    .eq("organization_id", organizationId)
    .eq("is_active", true)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("listProcessTemplatesServer", error);
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => {
    const { versions, ...template } = row as ProcessTemplate & {
      versions: ProcessTemplateVersion[] | null;
    };
    return mapListItem(template, versions);
  });
}

export async function getProcessTemplateDetailServer(
  organizationId: string,
  templateId: string,
): Promise<ProcessTemplateDetail | null> {
  const supabase = await createClient();
  const { data: template, error } = await supabase
    .from("process_templates")
    .select("*")
    .eq("id", templateId)
    .eq("organization_id", organizationId)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    console.error("getProcessTemplateDetailServer", error);
    throw new Error(error.message);
  }
  if (!template) {
    return null;
  }

  const { data: versions, error: vError } = await supabase
    .from("process_template_versions")
    .select("*")
    .eq("process_template_id", templateId)
    .eq("organization_id", organizationId)
    .order("version_number", { ascending: false });

  if (vError) {
    throw new Error(vError.message);
  }

  const draft = (versions ?? []).find((v) => v.status === "draft");
  let draft_tasks: ProcessTemplateTask[] = [];
  let draft_dependencies: Awaited<
    ReturnType<typeof listDraftTemplateDependenciesServer>
  > = [];

  if (draft) {
    const { data: tasks, error: tError } = await supabase
      .from("process_template_tasks")
      .select("*")
      .eq("process_template_version_id", draft.id)
      .eq("organization_id", organizationId)
      .order("sort_order", { ascending: true });

    if (tError) {
      throw new Error(tError.message);
    }
    draft_tasks = await enrichTemplateTasks((tasks ?? []) as TemplateTaskRow[]);
    draft_dependencies = await listDraftTemplateDependenciesServer(
      organizationId,
      draft.id,
    );
  }

  return {
    ...(template as ProcessTemplate),
    versions: (versions ?? []) as ProcessTemplateVersion[],
    draft_tasks,
    draft_dependencies,
  };
}

export async function createProcessTemplateServer(
  organizationId: string,
  userId: string,
  input: ProcessTemplateCreate,
): Promise<ProcessTemplateListItem> {
  const supabase = await createClient();

  const { data: template, error } = await supabase
    .from("process_templates")
    .insert({
      organization_id: organizationId,
      name: input.name,
      description: input.description ?? null,
      created_by: userId,
    })
    .select()
    .single();

  if (error) {
    console.error("createProcessTemplateServer", error);
    throw new Error(error.message);
  }

  const { data: version, error: vError } = await supabase
    .from("process_template_versions")
    .insert({
      organization_id: organizationId,
      process_template_id: template.id,
      version_number: 1,
      status: "draft",
    })
    .select()
    .single();

  if (vError) {
    throw new Error(vError.message);
  }

  return mapListItem(template as ProcessTemplate, [version as ProcessTemplateVersion]);
}

export async function addProcessTemplateTaskServer(
  organizationId: string,
  templateId: string,
  input: ProcessTemplateTaskCreate,
): Promise<ProcessTemplateTask> {
  const supabase = await createClient();
  const { data: draft, error: dError } = await supabase
    .from("process_template_versions")
    .select("id")
    .eq("process_template_id", templateId)
    .eq("organization_id", organizationId)
    .eq("status", "draft")
    .maybeSingle();

  if (dError) {
    throw new Error(dError.message);
  }
  if (!draft) {
    throw new Error("No draft version exists for this template");
  }

  let sortOrder = input.sort_order;
  if (sortOrder === undefined) {
    const { count } = await supabase
      .from("process_template_tasks")
      .select("id", { count: "exact", head: true })
      .eq("process_template_version_id", draft.id);
    sortOrder = count ?? 0;
  }

  if (input.default_assignee_id) {
    await assertAssigneeInOrg(organizationId, input.default_assignee_id);
  }

  const { data: task, error } = await supabase
    .from("process_template_tasks")
    .insert({
      organization_id: organizationId,
      process_template_version_id: draft.id,
      title: input.title,
      description: input.description ?? null,
      sort_order: sortOrder,
      default_assignee_id: input.default_assignee_id ?? null,
      default_target_days: input.default_target_days ?? null,
    })
    .select()
    .single();

  if (error) {
    console.error("addProcessTemplateTaskServer", error);
    throw new Error(error.message);
  }

  const [enriched] = await enrichTemplateTasks([task as TemplateTaskRow]);
  return enriched;
}

export async function updateProcessTemplateTaskServer(
  organizationId: string,
  templateId: string,
  taskId: string,
  input: UpdateProcessTemplateTaskInput,
): Promise<ProcessTemplateTask> {
  const supabase = await createClient();
  const { data: draft, error: dError } = await supabase
    .from("process_template_versions")
    .select("id")
    .eq("process_template_id", templateId)
    .eq("organization_id", organizationId)
    .eq("status", "draft")
    .maybeSingle();

  if (dError) {
    throw new Error(dError.message);
  }
  if (!draft) {
    throw new Error("No draft version exists for this template");
  }

  const { data: existing, error: eError } = await supabase
    .from("process_template_tasks")
    .select("id")
    .eq("id", taskId)
    .eq("process_template_version_id", draft.id)
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (eError) {
    throw new Error(eError.message);
  }
  if (!existing) {
    throw new Error("Task not found in this draft");
  }

  if (input.default_assignee_id) {
    await assertAssigneeInOrg(organizationId, input.default_assignee_id);
  }

  const patch: {
    default_assignee_id?: string | null;
    default_target_days?: number | null;
    updated_at: string;
  } = { updated_at: new Date().toISOString() };

  if (input.default_assignee_id !== undefined) {
    patch.default_assignee_id = input.default_assignee_id;
  }
  if (input.default_target_days !== undefined) {
    patch.default_target_days = input.default_target_days;
  }

  const { data: task, error } = await supabase
    .from("process_template_tasks")
    .update(patch)
    .eq("id", taskId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const [enriched] = await enrichTemplateTasks([task as TemplateTaskRow]);
  return enriched;
}

export async function publishProcessTemplateDraftServer(
  organizationId: string,
  templateId: string,
  userId: string,
): Promise<ProcessTemplateVersion> {
  const supabase = await createClient();
  const { data: draft, error: dError } = await supabase
    .from("process_template_versions")
    .select("*")
    .eq("process_template_id", templateId)
    .eq("organization_id", organizationId)
    .eq("status", "draft")
    .maybeSingle();

  if (dError) {
    throw new Error(dError.message);
  }
  if (!draft) {
    throw new Error("No draft version to publish");
  }

  const { count, error: cError } = await supabase
    .from("process_template_tasks")
    .select("id", { count: "exact", head: true })
    .eq("process_template_version_id", draft.id);

  if (cError) {
    throw new Error(cError.message);
  }
  if (!count || count < 1) {
    throw new Error("Add at least one task before publishing");
  }

  const { data: published, error: pError } = await supabase
    .from("process_template_versions")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
      published_by: userId,
    })
    .eq("id", draft.id)
    .select()
    .single();

  if (pError) {
    throw new Error(pError.message);
  }

  const maxVersion =
    (
      await supabase
        .from("process_template_versions")
        .select("version_number")
        .eq("process_template_id", templateId)
        .order("version_number", { ascending: false })
        .limit(1)
        .maybeSingle()
    ).data?.version_number ?? published.version_number;

  const { error: nextError } = await supabase.from("process_template_versions").insert({
    organization_id: organizationId,
    process_template_id: templateId,
    version_number: maxVersion + 1,
    status: "draft",
  });

  if (nextError) {
    console.error("publishProcessTemplateDraftServer next draft", nextError);
    throw new Error(nextError.message);
  }

  return published as ProcessTemplateVersion;
}
