import type { Profile, UserRole } from "@/lib/types";

/**
 * Role used for dashboard UI — returns the profile's real role.
 */
export async function getEffectiveRole(profile: Profile): Promise<UserRole> {
  return profile.role;
}
