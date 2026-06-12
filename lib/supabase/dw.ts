import { createClient } from "@supabase/supabase-js";

/**
 * Data warehouse Supabase client (server-only).
 * Requires DW_SUPABASE_URL + DW_SUPABASE_SERVICE_ROLE_KEY in .env.local
 */
export function createDwClient() {
  const url = process.env.DW_SUPABASE_URL;
  const key = process.env.DW_SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return null;
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function isDwConfigured(): boolean {
  return Boolean(
    process.env.DW_SUPABASE_URL && process.env.DW_SUPABASE_SERVICE_ROLE_KEY
  );
}
