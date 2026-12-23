import { createClient } from "@/lib/supabase/server";
import type { Department } from "@/types";
import type {
  CreateDepartmentInput,
  UpdateDepartmentInput,
} from "@/lib/validations/departments";

export async function listDepartmentsServer(
  organizationId: string,
  activeOnly = false,
): Promise<Department[]> {
  const supabase = await createClient();
  let query = supabase
    .from("departments")
    .select("*")
    .eq("organization_id", organizationId)
    .order("name", { ascending: true });

  if (activeOnly) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }
  return (data ?? []) as Department[];
}

export async function createDepartmentServer(
  organizationId: string,
  input: CreateDepartmentInput,
): Promise<Department> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("departments")
    .insert({
      organization_id: organizationId,
      name: input.name.trim(),
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("A department with this name already exists");
    }
    throw new Error(error.message);
  }
  return data as Department;
}

export async function updateDepartmentServer(
  organizationId: string,
  departmentId: string,
  input: UpdateDepartmentInput,
): Promise<Department> {
  const supabase = await createClient();
  const patch: {
    name?: string;
    is_active?: boolean;
    updated_at: string;
  } = { updated_at: new Date().toISOString() };

  if (input.name !== undefined) {
    patch.name = input.name.trim();
  }
  if (input.is_active !== undefined) {
    patch.is_active = input.is_active;
  }

  const { data, error } = await supabase
    .from("departments")
    .update(patch)
    .eq("id", departmentId)
    .eq("organization_id", organizationId)
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      throw new Error("A department with this name already exists");
    }
    throw new Error(error.message);
  }
  if (!data) {
    throw new Error("Department not found");
  }
  return data as Department;
}