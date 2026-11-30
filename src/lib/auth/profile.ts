import type { SupabaseClient, User } from "@supabase/supabase-js";
import {
  getFirstName,
  getInitials,
  type AuthUser,
} from "@/lib/auth/types";
import { profileToAuthUser } from "@/lib/auth/profile-server";
import { parseSignupRole } from "@/lib/auth/signup-role";
import type { Database } from "@/lib/supabase/database.types";

export { profileToAuthUser } from "@/lib/auth/profile-server";

export function authUserFromMetadata(user: User): AuthUser {
  const meta = user.user_metadata ?? {};
  const name =
    (typeof meta.full_name === "string" && meta.full_name) ||
    (typeof meta.name === "string" && meta.name) ||
    user.email?.split("@")[0] ||
    "User";

  return {
    id: user.id,
    name,
    email: user.email ?? "",
    firstName: getFirstName(name),
    avatarInitials: getInitials(name),
    role: parseSignupRole(meta.intended_role),
    avatarUrl: typeof meta.avatar_url === "string" ? meta.avatar_url : null,
  };
}

/**
 * Loads the app profile for the signed-in user.
 *
 * Falls back to auth metadata only when the profile row is genuinely
 * missing (e.g. the signup trigger hasn't run yet). Throws when the
 * query itself fails so callers don't silently downgrade the user's
 * role — the metadata fallback always reports `learner`.
 */
export async function fetchAuthUser(
  supabase: SupabaseClient<Database>,
  userId: string,
  fallbackUser?: User | null,
): Promise<AuthUser | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, avatar_url, admin_permissions")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load profile: ${error.message}`);
  }

  if (data) {
    return profileToAuthUser(data, fallbackUser?.email);
  }

  if (fallbackUser) {
    return authUserFromMetadata(fallbackUser);
  }

  return null;
}
