import { redirect } from "next/navigation";
import type { AdminPermissionId } from "@/lib/admin/permissions";
import { createClient } from "@/lib/supabase/server";
import {
  getRoleHomePath,
  roleSatisfies,
  type AuthRole,
} from "@/lib/auth/types";

/**
 * Server-side auth gate for layouts, pages, and route handlers.
 *
 * Redirects to login when unauthenticated or suspended. When `required` is
 * given, users whose role doesn't satisfy it are redirected to their own
 * home. The client-side `RequireAuth` still guards client navigations; this
 * gate is defense in depth for the initial server render and any server
 * actions rendered beneath it.
 *
 * The suspension check runs even without a `required` role: the learner
 * shell calls this bare, and skipping it there let a suspended account keep
 * browsing until its access token expired.
 */
export async function requireUser(required?: AuthRole) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, suspended")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    // Fail loudly rather than guessing a role and misrouting the user.
    throw new Error(`Failed to load profile role: ${error.message}`);
  }

  if (profile?.suspended) {
    await supabase.auth.signOut();
    redirect("/auth/login?error=suspended");
  }

  const role = profile?.role ?? "learner";
  if (required && !roleSatisfies(role, required)) {
    redirect(getRoleHomePath(role));
  }

  return { user, role };
}

/**
 * Server-side gate for a single admin capability. Superadmins always pass;
 * admins need the grant. Use on staff pages whose nav entry is permission
 * filtered, so a direct URL cannot bypass the filter.
 */
export async function requireAdminPermission(permission: AdminPermissionId) {
  await requireUser("admin");

  const supabase = await createClient();
  const { data: allowed, error } = await supabase.rpc("has_admin_permission", {
    perm: permission,
  });

  if (error) {
    throw new Error(
      `Failed to check the "${permission}" permission: ${error.message}. ` +
        "Make sure supabase/migrations/20260819141000_creator_role_fixes.sql " +
        "has been run.",
    );
  }

  if (!allowed) {
    redirect("/admin/dashboard");
  }
}
