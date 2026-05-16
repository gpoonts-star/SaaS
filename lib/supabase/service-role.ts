/**
 * Validates that SUPABASE_SERVICE_ROLE_KEY is a real service_role JWT (not the anon key).
 */
export function getSupabaseKeyRole(key: string): string | null {
  try {
    const parts = key.split(".");
    if (parts.length < 2) return null;
    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8")
    ) as { role?: string };
    return payload.role ?? null;
  } catch {
    return null;
  }
}

export function assertServiceRoleKey(): void {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is missing. Add it to .env.local from Supabase → Project Settings → API → service_role (secret)."
    );
  }

  const role = getSupabaseKeyRole(key);
  if (role !== "service_role") {
    throw new Error(
      `SUPABASE_SERVICE_ROLE_KEY is invalid (JWT role: "${role ?? "unknown"}"). ` +
        "You must use the service_role secret, not the anon or publishable key. " +
        "Supabase Dashboard → Project Settings → API → service_role → Reveal → copy into .env.local, then restart the dev server."
    );
  }
}
