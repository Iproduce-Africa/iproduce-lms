import type { SupabaseClient } from "@supabase/supabase-js";
import { formatPercentChange } from "@/lib/admin/metrics";
import { getInitials } from "@/lib/auth/types";
import type { Database } from "@/lib/supabase/database.types";

export type UserManagementStatus =
  | "active"
  | "inactive"
  | "flagged"
  | "suspended";

export interface ManagedUser {
  id: string;
  displayId: string;
  name: string;
  email: string;
  department: string;
  role: string;
  courseCount: number;
  progress: number;
  status: UserManagementStatus;
  flagged: boolean;
  suspended: boolean;
  initials: string;
  avatarUrl: string | null;
  /** ISO timestamp of account creation; drives the date-range filter. */
  joinedAt: string;
}

export interface UserManagementStat {
  id: string;
  label: string;
  value: string;
  change?: string;
  statusLabel?: string;
  statusTone?: "success" | "danger";
  icon: "users" | "trend" | "shield" | "alert";
}

export interface UserHealthInsights {
  retentionRate: number;
  newRegistrations: number;
}

export interface UserManagementData {
  users: ManagedUser[];
  stats: UserManagementStat[];
  insights: UserHealthInsights;
}

export const userDateRangeFilters = [
  { value: "all", label: "Date Range" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "year", label: "This year" },
] as const;

export type UserDateRangeFilter =
  (typeof userDateRangeFilters)[number]["value"];

export const userManagementPageSizeOptions = [10, 25, 50] as const;

/** Dropdown options built from the departments present in the data. */
export function buildDepartmentFilterOptions(users: ManagedUser[]) {
  const departments = [...new Set(users.map((user) => user.department))].sort();
  return [
    { value: "all", label: "Filter by Department" },
    ...departments.map((department) => ({
      value: department.toLowerCase(),
      label: department,
    })),
  ];
}

/** Dropdown options built from the roles present in the data. */
export function buildRoleFilterOptions(users: ManagedUser[]) {
  const roles = [...new Set(users.map((user) => user.role))].sort();
  return [
    { value: "all", label: "Role: All" },
    ...roles.map((role) => ({ value: role.toLowerCase(), label: role })),
  ];
}

interface ManagedUserRow {
  id: string;
  full_name: string;
  email: string;
  department: string;
  role: string;
  course_count: number;
  avg_progress: number;
  status: string;
  created_at: string;
  flagged?: boolean;
  suspended?: boolean;
  avatar_url?: string | null;
}

function toManagedUser(row: ManagedUserRow): ManagedUser {
  const name = row.full_name.trim() || row.email;
  const status = (row.status as UserManagementStatus) ?? "inactive";
  return {
    id: row.id,
    displayId: row.id.slice(0, 8).toUpperCase(),
    name,
    email: row.email,
    department: row.department,
    role: row.role,
    courseCount: row.course_count,
    progress: row.avg_progress,
    status,
    flagged: Boolean(row.flagged ?? status === "flagged"),
    suspended: Boolean(row.suspended ?? status === "suspended"),
    initials: getInitials(name),
    avatarUrl: row.avatar_url ?? null,
    joinedAt: row.created_at,
  };
}

interface RawUserManagementStats {
  total_learners: number;
  total_learners_prev_week: number;
  avg_progress: number;
  active_now: number;
  needs_review: number;
  retention_rate: number;
  new_registrations_week: number;
}

function buildStats(raw: RawUserManagementStats): UserManagementStat[] {
  return [
    {
      id: "total-learners",
      label: "Total Learners",
      value: raw.total_learners.toLocaleString(),
      change: formatPercentChange(
        raw.total_learners,
        raw.total_learners_prev_week,
      ),
      icon: "users",
    },
    {
      id: "avg-progress",
      label: "Avg. Progress",
      value: `${raw.avg_progress}%`,
      icon: "trend",
    },
    {
      id: "active-now",
      label: "Active Now",
      value: raw.active_now.toLocaleString(),
      statusLabel: "Active",
      statusTone: "success",
      icon: "shield",
    },
    {
      id: "needs-review",
      label: "Needs Review",
      value: raw.needs_review.toLocaleString(),
      statusLabel: "Pending",
      statusTone: "danger",
      icon: "alert",
    },
  ];
}

/** Loads learners + stats for the user management screens (staff-gated RPCs). */
export async function fetchUserManagementData(
  supabase: SupabaseClient<Database>,
): Promise<UserManagementData> {
  const [usersRes, statsRes] = await Promise.all([
    supabase.rpc("admin_managed_users"),
    supabase.rpc("admin_user_management_stats"),
  ]);

  const firstError = usersRes.error ?? statsRes.error;
  if (firstError) {
    throw new Error(
      `Failed to load user management data: ${firstError.message}. ` +
        "Make sure the curriculum/management migration has been run.",
    );
  }

  const raw = statsRes.data as unknown as RawUserManagementStats;

  return {
    users: (usersRes.data ?? []).map(toManagedUser),
    stats: buildStats(raw),
    insights: {
      retentionRate: raw.retention_rate,
      newRegistrations: raw.new_registrations_week,
    },
  };
}

export function filterManagedUsers(
  users: ManagedUser[],
  filters: {
    department: string;
    role: string;
    dateRange: UserDateRangeFilter;
    query?: string;
  },
) {
  const normalizedQuery = filters.query?.trim().toLowerCase() ?? "";
  const joinedAfter = dateRangeStart(filters.dateRange);

  return users.filter((user) => {
    const matchesDepartment =
      filters.department === "all" ||
      user.department.toLowerCase() === filters.department;
    const matchesRole =
      filters.role === "all" || user.role.toLowerCase() === filters.role;
    const matchesDateRange =
      joinedAfter === null || new Date(user.joinedAt) >= joinedAfter;
    const matchesQuery =
      normalizedQuery.length === 0 ||
      user.name.toLowerCase().includes(normalizedQuery) ||
      user.email.toLowerCase().includes(normalizedQuery) ||
      user.displayId.toLowerCase().includes(normalizedQuery);

    return matchesDepartment && matchesRole && matchesDateRange && matchesQuery;
  });
}

function dateRangeStart(range: UserDateRangeFilter): Date | null {
  const now = new Date();
  switch (range) {
    case "7d":
      return new Date(now.getTime() - 7 * 86400_000);
    case "30d":
      return new Date(now.getTime() - 30 * 86400_000);
    case "90d":
      return new Date(now.getTime() - 90 * 86400_000);
    case "year":
      return new Date(now.getFullYear(), 0, 1);
    default:
      return null;
  }
}

export function paginateManagedUsers<T>(
  items: T[],
  page: number,
  pageSize: number,
) {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    currentPage,
    totalPages,
    totalItems,
    pageSize,
  };
}

export function getProgressBarColor(progress: number) {
  if (progress >= 70) return "bg-secondary";
  if (progress >= 35) return "bg-tertiary";
  return "bg-error";
}

export function getUserAvatarStyles(status: UserManagementStatus) {
  switch (status) {
    case "active":
      return "bg-secondary-container text-on-secondary-container";
    case "inactive":
      return "bg-surface-container-high text-on-surface-variant";
    case "flagged":
      return "bg-error-container text-on-error-container";
    case "suspended":
      return "bg-tertiary-fixed text-on-tertiary-container";
  }
}

export function getUserStatusStyles(status: UserManagementStatus) {
  switch (status) {
    case "active":
      return {
        label: "Active",
        dotClassName: "bg-secondary",
        badgeClassName: "bg-secondary-container/50 text-on-secondary-container",
      };
    case "inactive":
      return {
        label: "Inactive",
        dotClassName: "bg-outline",
        badgeClassName: "bg-surface-container text-on-surface-variant",
      };
    case "flagged":
      return {
        label: "Flagged",
        dotClassName: "bg-error",
        badgeClassName: "bg-error-container text-on-error-container",
      };
    case "suspended":
      return {
        label: "Suspended",
        dotClassName: "bg-tertiary",
        badgeClassName: "bg-tertiary-fixed/60 text-on-tertiary-container",
      };
  }
}
