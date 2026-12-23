import { createClient } from "@supabase/supabase-js";

import { env } from "@/env";
import type { Database } from "@/types/database";

/**
 * Secret key client — use only on the server for privileged operations.
 * Never import from client components.
 */
export function createAdminClient() {
  return createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SECRET_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
