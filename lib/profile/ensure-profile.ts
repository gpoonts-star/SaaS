import { getProfile } from "@/lib/get-profile";
import type { Profile } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

/** @deprecated Use getProfile — profiles are provisioned by admins, not self-created. */
export async function ensureProfile(user: User): Promise<Profile> {
  return getProfile(user);
}
