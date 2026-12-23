"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { resolveDefaultAppPath } from "@/lib/auth/post-login-redirect";
import { getSessionUser } from "@/lib/server/auth";
import { createClient } from "@/lib/supabase/server";
import { sanitizeRedirectPath } from "@/lib/utils/safe-redirect";
import { loginSchema, signupSchema } from "@/lib/validations/auth";

export async function signIn(
  _prev: { error?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string }> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  const redirectRaw = formData.get("redirectTo");
  let next = sanitizeRedirectPath(
    typeof redirectRaw === "string" ? redirectRaw : null,
  );
  const session = await getSessionUser();
  if (session && (next === "/overview" || next === "/")) {
    next = resolveDefaultAppPath(session);
  }
  redirect(next);
}

export async function signUp(
  _prev: { error?: string; success?: boolean } | undefined,
  formData: FormData,
): Promise<{ error?: string; success?: boolean }> {
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function signOut(): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    return { error: error.message };
  }
  revalidatePath("/", "layout");
  return {};
}
