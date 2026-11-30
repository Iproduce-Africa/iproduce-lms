import { normalizeAdminPermissions } from "@/lib/admin/permissions";
import type { Profile } from "@/lib/supabase/database.types";
import {
  getFirstName,
  getInitials,
  type AuthUser,
} from "@/lib/auth/types";

/** The profile columns needed to build an AuthUser. */
export type ProfileSummary = Pick<
  Profile,
  "id" | "email" | "full_name" | "role" | "avatar_url"
> & {
  admin_permissions?: Profile["admin_permissions"] | null;
};

/** Server-safe profile → AuthUser mapper (no browser client). */
export function profileToAuthUser(
  profile: ProfileSummary,
  fallbackEmail?: string | null,
): AuthUser {
  const name = profile.full_name?.trim() || profile.email || "User";
  return {
    id: profile.id,
    name,
    email: profile.email || fallbackEmail || "",
    firstName: getFirstName(name),
    avatarInitials: getInitials(name),
    role: profile.role,
    avatarUrl: profile.avatar_url,
    permissions: normalizeAdminPermissions(
      profile.admin_permissions,
      profile.role,
    ),
  };
}
