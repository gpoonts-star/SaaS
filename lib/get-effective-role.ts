import { cookies } from "next/headers";
import type { Profile, UserRole } from "@/lib/types";
import { ALL_ROLES } from "@/lib/roles";

/**
 * Role used for dashboard UI — mock cookie overrides DB profile for preview only.
 */
export async function getEffectiveRole(profile: Profile): Promise<UserRole> {
  const cookieStore = await cookies();
  const mockRole = cookieStore.get("mock_role")?.value as UserRole | undefined;

  if (mockRole && ALL_ROLES.includes(mockRole)) {
    return mockRole;
  }

  return profile.role;
}
