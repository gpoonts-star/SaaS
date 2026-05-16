import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { assertServiceRoleKey } from "@/lib/supabase/service-role";

/**
 * Service-role client — server only. Bypasses RLS for admin/repair tasks.
 */
export function createAdminClient() {
  assertServiceRoleKey();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  if (!url) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  }

  return createClient<Database>(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
