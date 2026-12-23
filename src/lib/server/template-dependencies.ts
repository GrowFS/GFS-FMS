import { wouldCreateCycle } from "@/lib/dag/detect-cycle";
import { createClient } from "@/lib/supabase/server";
import type { ProcessTemplateDependency } from "@/types";
import type { CreateTemplateDependencyInput } from "@/lib/validations/template-dependencies";

async function getDraftVersionId(
  organizationId: string,
  templateId: string,
): Promise<string> {
  const supabase = await createClient();
  const { data: draft, error } = await supabase
    .from("process_template_versions")
    .select("id")
    .eq("process_template_id", templateId)
    .eq("organization_id", organizationId)
    .eq("status", "draft")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!draft) {
    throw new Error("No draft version exists for this template");
  }
  return draft.id;
}

export async function listDraftTemplateDependenciesServer(
  organizationId: string,
  draftVersionId: string,
): Promise<ProcessTemplateDependency[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("process_template_dependencies")
    .select("*")
    .eq("organization_id", organizationId)
    .eq("process_template_version_id", draftVersionId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }
  return (data ?? []) as ProcessTemplateDependency[];
}

async function assertTasksOnDraft(
  organizationId: string,
  draftVersionId: string,
  taskIds: string[],
): Promise<void> {
  const supabase = await createClient();
  const unique = [...new Set(taskIds)];
  const { data, error } = await supabase
    .from("process_template_tasks")
    .select("id")
    .eq("organization_id", organizationId)
    .eq("process_template_version_id", draftVersionId)
    .in("id", unique);

  if (error) {
    throw new Error(error.message);
  }
  if ((data ?? []).length !== unique.length) {
    throw new Error("One or both tasks are not on the current draft version");
  }
}

export async function createTemplateDependencyServer(
  organizationId: string,
  templateId: string,
  input: CreateTemplateDependencyInput,
): Promise<ProcessTemplateDependency> {
  const draftVersionId = await getDraftVersionId(organizationId, templateId);
  await assertTasksOnDraft(organizationId, draftVersionId, [
    input.predecessor_task_id,
    input.successor_task_id,
  ]);

  const existing = await listDraftTemplateDependenciesServer(
    organizationId,
    draftVersionId,
  );

  const duplicate = existing.some(
    (d) =>
      d.predecessor_task_id === input.predecessor_task_id &&
      d.successor_task_id === input.successor_task_id,
  );
  if (duplicate) {
    throw new Error("This dependency already exists");
  }

  if (
    wouldCreateCycle(existing, input.predecessor_task_id, input.successor_task_id)
  ) {
    throw new Error("This dependency would create a circular reference");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("process_template_dependencies")
    .insert({
      organization_id: organizationId,
      process_template_version_id: draftVersionId,
      predecessor_task_id: input.predecessor_task_id,
      successor_task_id: input.successor_task_id,
      dependency_type: input.dependency_type,
      logic_type: input.logic_type,
    })
    .select()
    .single();

  if (error) {
    console.error("createTemplateDependencyServer", error);
    throw new Error(error.message);
  }

  return data as ProcessTemplateDependency;
}

export async function deleteTemplateDependencyServer(
  organizationId: string,
  templateId: string,
  dependencyId: string,
): Promise<void> {
  const draftVersionId = await getDraftVersionId(organizationId, templateId);
  const supabase = await createClient();
  const { error } = await supabase
    .from("process_template_dependencies")
    .delete()
    .eq("id", dependencyId)
    .eq("organization_id", organizationId)
    .eq("process_template_version_id", draftVersionId);

  if (error) {
    throw new Error(error.message);
  }
}
