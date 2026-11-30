import type { UserRole } from "@/lib/supabase/database.types";

/** Permissions that can be granted to staff beyond the base admin shell. */
export const adminPermissionIds = [
  "courses",
  "certificates",
  "learners",
  "creators",
  "analytics",
  "invite-learners",
  "settings",
  "invite-admins",
  "role-management",
] as const;

export type AdminPermissionId = (typeof adminPermissionIds)[number];

export interface AdminPermissionOption {
  id: AdminPermissionId;
  label: string;
  description: string;
  /** Only assignable when inviting/editing a superadmin. */
  superadminOnly?: boolean;
}

export const adminPermissionOptions: AdminPermissionOption[] = [
  {
    id: "courses",
    label: "Courses",
    description: "Create, edit, publish, and delete courses.",
  },
  {
    id: "certificates",
    label: "Certificates",
    description: "Manage certificate templates and designs.",
  },
  {
    id: "learners",
    label: "User management",
    description: "View learners, filters, and bulk registry tools.",
  },
  {
    id: "creators",
    label: "Manage creators",
    description: "Review creator accounts and unpublish violating courses.",
  },
  {
    id: "analytics",
    label: "Analytics",
    description: "View platform analytics and audit activity.",
  },
  {
    id: "invite-learners",
    label: "Invite learners",
    description: "Add individual learners and import CSV invites.",
  },
  {
    id: "settings",
    label: "Settings",
    description: "Edit organization and system preferences.",
  },
  {
    id: "invite-admins",
    label: "Invite admins",
    description: "Invite or promote other administrators.",
    superadminOnly: true,
  },
  {
    id: "role-management",
    label: "Role management",
    description: "Change member roles across the platform.",
    superadminOnly: true,
  },
];

/** Permissions shown when inviting a regular admin. */
export function getAssignablePermissionsForRole(role: UserRole) {
  if (role === "superadmin") {
    return adminPermissionOptions;
  }
  if (role === "admin") {
    return adminPermissionOptions.filter((option) => !option.superadminOnly);
  }
  return [];
}

export function defaultPermissionsForRole(role: UserRole): AdminPermissionId[] {
  return getAssignablePermissionsForRole(role).map((option) => option.id);
}

export function normalizeAdminPermissions(
  value: unknown,
  role: UserRole,
): AdminPermissionId[] {
  if (role === "learner" || role === "creator") return [];

  const allowed = new Set(
    getAssignablePermissionsForRole(role).map((option) => option.id),
  );

  const incoming = Array.isArray(value)
    ? value.filter(
        (item): item is AdminPermissionId =>
          typeof item === "string" &&
          (adminPermissionIds as readonly string[]).includes(item),
      )
    : [];

  const filtered = incoming.filter((id) => allowed.has(id));

  // Superadmins always keep governance permissions even if omitted.
  if (role === "superadmin") {
    const withGovernance = new Set(filtered);
    withGovernance.add("invite-admins");
    withGovernance.add("role-management");
    return adminPermissionIds.filter((id) => withGovernance.has(id));
  }

  if (filtered.length === 0) {
    return defaultPermissionsForRole(role);
  }

  return filtered;
}

export function hasAdminPermission(
  role: UserRole | null | undefined,
  permissions: readonly AdminPermissionId[] | null | undefined,
  required: AdminPermissionId,
) {
  if (role === "superadmin") return true;
  if (role !== "admin") return false;
  return (permissions ?? []).includes(required);
}

/** Map admin nav hrefs to the permission that unlocks them. */
export function permissionForAdminHref(
  href: string,
): AdminPermissionId | null {
  if (href.startsWith("/admin/courses")) return "courses";
  if (href.startsWith("/admin/certificates")) return "certificates";
  if (href.startsWith("/admin/user-management")) return "learners";
  if (href.startsWith("/admin/creators")) return "creators";
  if (href.startsWith("/admin/analytics")) return "analytics";
  if (href.startsWith("/admin/settings")) return "settings";
  if (href.startsWith("/admin/admin-management")) return "invite-admins";
  if (href.startsWith("/admin/management")) return "learners";
  return null;
}
