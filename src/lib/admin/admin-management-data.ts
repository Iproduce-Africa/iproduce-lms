import { formatDistanceToNowStrict } from "date-fns";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  normalizeAdminPermissions,
  type AdminPermissionId,
} from "@/lib/admin/permissions";
import { getInitials } from "@/lib/auth/types";
import type { Database, UserRole } from "@/lib/supabase/database.types";

export type AdminPersonnelRole = "superadmin" | "admin" | "learner" | "creator";

export interface ActiveAdministrator {
  id: string;
  displayId: string;
  name: string;
  email: string;
  role: UserRole;
  lastActive: string;
  /** ISO timestamp for last activity; null when never active. */
  lastActiveAt: string | null;
  initials: string;
  avatarUrl: string | null;
  avatarTone?: "primary" | "neutral" | "photo";
  permissions: AdminPermissionId[];
  suspended: boolean;
}

export const adminStatusFilters = [
  { value: "all", label: "Status: All" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
] as const;

export type AdminStatusFilter = (typeof adminStatusFilters)[number]["value"];

export const adminRoleFilters = [
  { value: "all", label: "Role: All" },
  { value: "admin", label: "Admin" },
  { value: "superadmin", label: "Super Admin" },
] as const;

export type AdminRoleFilter = (typeof adminRoleFilters)[number]["value"];

export const adminActivityFilters = [
  { value: "all", label: "Activity: All" },
  { value: "7d", label: "Active 7 days" },
  { value: "30d", label: "Active 30 days" },
  { value: "90d", label: "Active 90 days" },
] as const;

export type AdminActivityFilter =
  (typeof adminActivityFilters)[number]["value"];

export const adminManagementPageSizeOptions = [10, 25, 50] as const;

export interface AdministratorsData {
  administrators: ActiveAdministrator[];
  count: number;
  lastSecurityAuditAt: string | null;
  lastSecurityAuditLabel: string;
}

/** Loads the staff roster with last-activity timestamps (staff-gated RPC). */
export async function fetchAdministrators(
  supabase: SupabaseClient<Database>,
): Promise<AdministratorsData> {
  const [staffRes, auditRes] = await Promise.all([
    supabase.rpc("admin_staff_list"),
    supabase
      .from("audit_logs")
      .select("created_at, event_type")
      .ilike("event_type", "%security%")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (staffRes.error) {
    throw new Error(
      `Failed to load administrators: ${staffRes.error.message}. ` +
        "Make sure the curriculum/management migration has been run " +
        "and 20260716120000_admin_permissions.sql has been applied.",
    );
  }

  const administrators = (staffRes.data ?? []).map((row) => {
    const name = row.full_name.trim() || row.email;
    return {
      id: row.id,
      displayId: row.id.slice(0, 8).toUpperCase(),
      name,
      email: row.email,
      role: row.role,
      lastActive: row.last_active_at
        ? formatDistanceToNowStrict(new Date(row.last_active_at), {
            addSuffix: true,
          })
        : "—",
      lastActiveAt: row.last_active_at,
      initials: getInitials(name),
      avatarUrl: row.avatar_url ?? null,
      avatarTone: (row.role === "superadmin" ? "primary" : "neutral") as
        | "primary"
        | "neutral",
      permissions: normalizeAdminPermissions(
        row.admin_permissions,
        row.role,
      ),
      suspended: Boolean(row.suspended),
    };
  });

  const lastSecurityAuditAt = auditRes.error
    ? null
    : (auditRes.data?.created_at ?? null);

  return {
    administrators,
    count: administrators.length,
    lastSecurityAuditAt,
    lastSecurityAuditLabel: lastSecurityAuditAt
      ? `Your last security review was ${formatDistanceToNowStrict(
          new Date(lastSecurityAuditAt),
          { addSuffix: true },
        )}.`
      : "No security review has been recorded yet. Run a periodic audit to keep access healthy.",
  };
}

/** Real platform roles (matches DB `user_role` enum). */
export const adminRoleDefinitions = [
  {
    id: "superadmin" as const,
    name: "Super Admin",
    description:
      "Full system access, role management, settings, and personnel control.",
    icon: "shield" as const,
    iconTone: "success" as const,
  },
  {
    id: "admin" as const,
    name: "Admin",
    description:
      "Manage courses, certificates, learners, and analytics across the platform.",
    icon: "pencil" as const,
    iconTone: "warning" as const,
  },
  {
    id: "learner" as const,
    name: "Learner",
    description:
      "Enroll in published courses, complete lessons and quizzes, and earn certificates.",
    icon: "eye" as const,
    iconTone: "neutral" as const,
  },
  {
    id: "creator" as const,
    name: "Creator",
    description:
      "Create and publish their own public or private courses, and manage their learners.",
    icon: "pencil" as const,
    iconTone: "warning" as const,
  },
] as const;

export type PermissionMatrixView = "by-role" | "by-feature";

export interface RoleCapability {
  id: string;
  label: string;
  /** Roles that have this capability. */
  roles: AdminPersonnelRole[];
}

/** Authoritative capability map — mirrors what the app actually gates on. */
export const roleCapabilities: RoleCapability[] = [
  {
    id: "admin-shell",
    label: "Access admin dashboard",
    roles: ["admin", "superadmin"],
  },
  {
    id: "courses",
    label: "Create & publish courses",
    roles: ["admin", "superadmin", "creator"],
  },
  {
    id: "certificates",
    label: "Manage certificates",
    roles: ["admin", "superadmin"],
  },
  {
    id: "learners",
    label: "Manage learners",
    roles: ["admin", "superadmin"],
  },
  {
    id: "analytics",
    label: "View analytics & audit logs",
    roles: ["admin", "superadmin"],
  },
  {
    id: "creator-analytics",
    label: "View own course analytics",
    roles: ["creator"],
  },
  {
    id: "invite-learners",
    label: "Invite learners",
    roles: ["admin", "superadmin"],
  },
  {
    id: "manage-creators",
    label: "Manage creators & review their courses",
    roles: ["admin", "superadmin"],
  },
  {
    id: "invite-admins",
    label: "Invite / promote admins",
    roles: ["superadmin"],
  },
  {
    id: "role-management",
    label: "Change user roles",
    roles: ["superadmin"],
  },
  {
    id: "settings",
    label: "Edit system settings",
    roles: ["admin", "superadmin"],
  },
  {
    id: "learner-app",
    label: "Access learner app",
    roles: ["learner", "creator", "admin", "superadmin"],
  },
  {
    id: "creator-shell",
    label: "Access creator studio",
    roles: ["creator"],
  },
];

export const permissionMatrixGroups = [
  {
    id: "access",
    title: "Access",
    icon: "profile" as const,
    capabilityIds: ["admin-shell", "creator-shell", "learner-app", "settings"],
  },
  {
    id: "content",
    title: "Content & Learners",
    icon: "courses" as const,
    capabilityIds: ["courses", "certificates", "learners", "invite-learners", "creator-analytics"],
  },
  {
    id: "governance",
    title: "Governance",
    icon: "chart" as const,
    capabilityIds: [
      "analytics",
      "manage-creators",
      "invite-admins",
      "role-management",
    ],
  },
] as const;

export function getCapabilityById(id: string) {
  return roleCapabilities.find((capability) => capability.id === id);
}

export function getAdminRoleBadgeStyles(role: UserRole) {
  switch (role) {
    case "superadmin":
      return {
        label: "Super Admin",
        className: "bg-secondary-container text-on-secondary-container",
      };
    case "admin":
      return {
        label: "Admin",
        className: "bg-tertiary-fixed/60 text-on-tertiary-container",
      };
    case "creator":
      return {
        label: "Creator",
        className: "bg-primary-container/40 text-primary",
      };
    default:
      return {
        label: "Learner",
        className: "bg-surface-container text-on-surface-variant",
      };
  }
}

export function getAdministratorAvatarStyles(
  tone: ActiveAdministrator["avatarTone"],
) {
  switch (tone) {
    case "photo":
      return "bg-gradient-to-br from-primary-container via-secondary to-primary text-on-primary";
    case "neutral":
      return "bg-surface-container-high text-on-surface-variant";
    case "primary":
    default:
      return "bg-secondary-container text-on-secondary-container";
  }
}

export function filterAdministrators(
  administrators: ActiveAdministrator[],
  filters: {
    role: AdminRoleFilter;
    status: AdminStatusFilter;
    activity: AdminActivityFilter;
    query?: string;
  },
) {
  const normalizedQuery = filters.query?.trim().toLowerCase() ?? "";
  const activityAfter = activityRangeStart(filters.activity);

  return administrators.filter((admin) => {
    const matchesRole =
      filters.role === "all" || admin.role === filters.role;
    const matchesStatus =
      filters.status === "all" ||
      (filters.status === "suspended"
        ? admin.suspended
        : !admin.suspended);
    const matchesActivity =
      activityAfter === null ||
      (admin.lastActiveAt !== null &&
        new Date(admin.lastActiveAt) >= activityAfter);
    const matchesQuery =
      normalizedQuery.length === 0 ||
      admin.name.toLowerCase().includes(normalizedQuery) ||
      admin.email.toLowerCase().includes(normalizedQuery) ||
      admin.displayId.toLowerCase().includes(normalizedQuery);

    return matchesRole && matchesStatus && matchesActivity && matchesQuery;
  });
}

function activityRangeStart(range: AdminActivityFilter): Date | null {
  const now = new Date();
  switch (range) {
    case "7d":
      return new Date(now.getTime() - 7 * 86400_000);
    case "30d":
      return new Date(now.getTime() - 30 * 86400_000);
    case "90d":
      return new Date(now.getTime() - 90 * 86400_000);
    default:
      return null;
  }
}
