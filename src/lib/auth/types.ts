import type { AdminPermissionId } from "@/lib/admin/permissions";
import type { UserRole } from "@/lib/supabase/database.types";

export type AuthRole = UserRole;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  firstName: string;
  avatarInitials: string;
  role: AuthRole;
  avatarUrl?: string | null;
  /** Capability grants for staff; superadmins are treated as having all. */
  permissions?: AdminPermissionId[];
}

export type AuthResult =
  | { ok: true; user: AuthUser; pending?: false }
  | {
      /** Flow continues out-of-band (confirmation email, OAuth redirect). */
      ok: true;
      user: null;
      pending: true;
      message: string;
    }
  | { ok: false; error: string };

/** Roles that can access the admin app shell. */
export function isStaffRole(role: AuthRole) {
  return role === "admin" || role === "superadmin";
}

export function isCreatorRole(role: AuthRole) {
  return role === "creator";
}

export function isSuperAdmin(role: AuthRole) {
  return role === "superadmin";
}

/** Display label for a platform role. */
export function getRoleLabel(role: AuthRole) {
  if (role === "superadmin") return "Super Admin";
  if (role === "admin") return "System Administrator";
  if (role === "creator") return "Creator";
  return "Learner";
}

/** Display label for staff roles in the admin UI. */
export function getStaffRoleLabel(role: AuthRole) {
  return getRoleLabel(role);
}

export function getRoleHomePath(role: AuthRole) {
  if (isStaffRole(role)) return "/admin/dashboard";
  if (isCreatorRole(role)) return "/creator/dashboard";
  return "/learner/dashboard";
}

export function getAuthHomePath(user: AuthUser) {
  return getRoleHomePath(user.role);
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return (parts[0]?.slice(0, 2) ?? "U").toUpperCase();
}

export function getFirstName(name: string) {
  return name.trim().split(/\s+/).filter(Boolean)[0] ?? name;
}

/**
 * Whether `userRole` satisfies a route requirement.
 * - `admin` requirement: admin or superadmin
 * - `superadmin` requirement: superadmin only
 * - `creator` / `learner`: exact match
 */
export function roleSatisfies(userRole: AuthRole, required: AuthRole) {
  if (required === "admin") return isStaffRole(userRole);
  return userRole === required;
}
