import { createClient } from "@/lib/supabase/server";
import type { Organization } from "@/types";
import type { UpdateActiveOrganizationInput } from "@/lib/validations/organizations";

export async function getOrganizationServer(
  organizationId: string,
): Promise<Organization | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", organizationId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  return (data as Organization | null) ?? null;
}

export async function updateActiveOrganizationServer(
  organizationId: string,
  input: UpdateActiveOrganizationInput,
): Promise<Organization> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .update({
      name: input.name.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", organizationId)
    .select()
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    throw new Error("Organisation not found");
  }
  return data as Organization;
}