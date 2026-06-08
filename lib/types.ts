export type UserRole =
  | "super_admin"
  | "tenant_admin"
  | "teacher"
  | "student";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string;
  role: UserRole;
  tenant_id: string | null;
  avatar_url: string | null;
  preferred_locale: string;
  created_at: string;
  updated_at: string;
};

export type ProfileUpsert = {
  full_name: string;
  role: UserRole;
  tenant_id?: string | null;
  avatar_url?: string | null;
};
