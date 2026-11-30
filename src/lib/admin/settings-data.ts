import type { SupabaseClient } from "@supabase/supabase-js";
import { getStaffRoleLabel } from "@/lib/auth/types";
import type { Database, Json, UserRole } from "@/lib/supabase/database.types";

export const adminSettingsTabs = [
  { id: "profile", label: "Profile Settings" },
  { id: "system", label: "System Preferences" },
  { id: "roles", label: "Role Management" },
  { id: "security", label: "Security" },
  { id: "api", label: "API Integrations" },
] as const;

export type AdminSettingsTabId = (typeof adminSettingsTabs)[number]["id"];

/* ------------------------------------------------------------------ */
/* Live settings data                                                   */
/* ------------------------------------------------------------------ */

export interface AdminProfileSettings {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  department: string;
  location: string;
  bio: string;
  avatarInitials: string;
  roleBadge: string;
  role: UserRole;
}

export interface OrganizationSettings {
  legalEntityName: string;
  primaryIndustry: string;
  timeZone: string;
  supportEmail: string;
}

export interface RoleMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface IntegrationStatus {
  id: string;
  name: string;
  description: string;
  status: "active" | "not configured";
  detail: string;
}

export interface SystemHealth {
  /** Measured round-trip time of a database query at page load. */
  latencyMs: number;
  detail: string;
}

export interface LicenseUsage {
  learnerCount: number;
  learnerCap: number;
  storageUsedBytes: number;
  storageCapBytes: number;
}

export interface ApiStatusSummary {
  status: string;
  description: string;
}

export interface AdminSettingsData {
  userId: string | null;
  profile: AdminProfileSettings;
  departments: string[];
  organization: OrganizationSettings;
  notifications: Record<string, boolean>;
  securityPolicies: Record<string, boolean>;
  learnerCount: number;
  members: RoleMember[];
  integrations: IntegrationStatus[];
  supabaseKeyMasked: string;
  health: SystemHealth;
  license: LicenseUsage;
  apiStatus: ApiStatusSummary;
  lastSavedAt: string | null;
}

const defaultOrganization: OrganizationSettings = {
  legalEntityName: "iProduce",
  primaryIndustry: "higher-education",
  timeZone: "africa-lagos",
  supportEmail: "",
};

function parseRecord(value: Json | undefined): Record<string, Json | undefined> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }
  return value as Record<string, Json | undefined>;
}

function parseToggles(
  value: Json | undefined,
  definitions: readonly { id: string; defaultEnabled: boolean }[],
): Record<string, boolean> {
  const stored = parseRecord(value);
  return Object.fromEntries(
    definitions.map((definition) => [
      definition.id,
      typeof stored[definition.id] === "boolean"
        ? (stored[definition.id] as boolean)
        : definition.defaultEnabled,
    ]),
  );
}

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return (parts[0]?.slice(0, 2) ?? "AD").toUpperCase();
}

function maskKey(key: string) {
  if (key.length <= 16) return "••••••••";
  return `${key.slice(0, 10)}••••••••${key.slice(-4)}`;
}

/** Real connection status of the services the app is wired to. */
function buildIntegrationStatuses(): IntegrationStatus[] {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const supabaseHost = supabaseUrl ? new URL(supabaseUrl).hostname : "not set";
  const cloudinaryConfigured = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET,
  );

  return [
    {
      id: "supabase",
      name: "Supabase (Database & Auth)",
      description:
        "Postgres database, authentication, and row-level security for the platform.",
      status: supabaseUrl ? "active" : "not configured",
      detail: `Project host: ${supabaseHost}`,
    },
    {
      id: "supabase-storage",
      name: "Supabase Storage (Documents)",
      description:
        "Stores lesson PDFs and other document assets in the course-assets bucket.",
      status: supabaseUrl ? "active" : "not configured",
      detail: "Bucket: course-assets (public read, staff write)",
    },
    {
      id: "cloudinary",
      name: "Cloudinary (Image CDN)",
      description:
        "Hosts uploaded images for course thumbnails and profile photos behind a CDN.",
      status: cloudinaryConfigured ? "active" : "not configured",
      detail: cloudinaryConfigured
        ? `Cloud: ${process.env.CLOUDINARY_CLOUD_NAME}`
        : "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    },
  ];
}

/** Loads the signed-in admin's profile + platform settings. */
export async function fetchAdminSettingsData(
  supabase: SupabaseClient<Database>,
): Promise<AdminSettingsData> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Time one lightweight round-trip as the live health measurement.
  const latencyStart = Date.now();
  await supabase.rpc("is_staff");
  const latencyMs = Date.now() - latencyStart;

  const [profileRes, settingsRes, learnersRes, membersRes, storageRes] =
    await Promise.all([
      user
        ? supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      supabase.from("app_settings").select("key, value, updated_at"),
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "learner"),
      supabase
        .from("profiles")
        .select("id, full_name, email, role, department")
        .order("full_name", { ascending: true }),
      supabase.rpc("admin_storage_usage"),
    ]);

  if (settingsRes.error) {
    throw new Error(
      `Failed to load settings: ${settingsRes.error.message}. ` +
      "Make sure the profile/settings migration (supabase/migrations/20260712150000_profile_settings.sql) has been run.",
    );
  }

  if (storageRes.error) {
    throw new Error(
      `Failed to load storage usage: ${storageRes.error.message}. ` +
        "Make sure the storage usage migration (supabase/migrations/20260713100000_storage_usage.sql) has been run.",
    );
  }

  const profile = profileRes.data;
  const settingsByKey = new Map(
    (settingsRes.data ?? []).map((row) => [row.key, row]),
  );

  const organizationStored = parseRecord(settingsByKey.get("organization")?.value);
  const organization: OrganizationSettings = {
    legalEntityName:
      typeof organizationStored.legalEntityName === "string"
        ? organizationStored.legalEntityName
        : defaultOrganization.legalEntityName,
    primaryIndustry:
      typeof organizationStored.primaryIndustry === "string"
        ? organizationStored.primaryIndustry
        : defaultOrganization.primaryIndustry,
    timeZone:
      typeof organizationStored.timeZone === "string"
        ? organizationStored.timeZone
        : defaultOrganization.timeZone,
    supportEmail:
      typeof organizationStored.supportEmail === "string"
        ? organizationStored.supportEmail
        : defaultOrganization.supportEmail,
  };

  const departments = [
    ...new Set(
      (membersRes.data ?? [])
        .map((row) => row.department)
        .filter((department) => department.trim().length > 0),
    ),
  ].sort();

  const savedTimestamps = [
    profile?.updated_at,
    ...(settingsRes.data ?? []).map((row) => row.updated_at),
  ].filter((value): value is string => Boolean(value));

  const fullName = profile?.full_name?.trim() || "Administrator";

  const licenseStored = parseRecord(settingsByKey.get("license")?.value);
  const learnerCap =
    typeof licenseStored.learnerCap === "number" && licenseStored.learnerCap > 0
      ? licenseStored.learnerCap
      : 2000;
  const storageCapGb =
    typeof licenseStored.storageCapGb === "number" &&
    licenseStored.storageCapGb > 0
      ? licenseStored.storageCapGb
      : 1;

  const integrations = buildIntegrationStatuses();
  const activeIntegrations = integrations.filter(
    (integration) => integration.status === "active",
  ).length;

  return {
    userId: user?.id ?? null,
    profile: {
      fullName,
      jobTitle: profile?.job_title ?? "",
      email: profile?.email ?? user?.email ?? "",
      phone: profile?.phone ?? "",
      department: profile?.department ?? "General",
      location: profile?.location ?? "",
      bio: profile?.bio ?? "",
      avatarInitials: initialsFromName(fullName),
      roleBadge: profile ? getStaffRoleLabel(profile.role) : "Administrator",
      role: profile?.role ?? "admin",
    },
    departments: departments.length > 0 ? departments : ["General"],
    organization,
    notifications: parseToggles(
      settingsByKey.get("notifications")?.value,
      systemNotificationToggles,
    ),
    securityPolicies: parseToggles(
      settingsByKey.get("security_policies")?.value,
      securityPolicyToggles,
    ),
    learnerCount: learnersRes.count ?? 0,
    members: (membersRes.data ?? []).map((row) => ({
      id: row.id,
      name: row.full_name.trim() || row.email,
      email: row.email,
      role: row.role,
    })),
    integrations,
    supabaseKeyMasked: maskKey(
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      "",
    ),
    health: {
      latencyMs,
      detail: "Measured against the database when this page loaded.",
    },
    license: {
      learnerCount: learnersRes.count ?? 0,
      learnerCap,
      storageUsedBytes: storageRes.data ?? 0,
      storageCapBytes: storageCapGb * 1024 * 1024 * 1024,
    },
    apiStatus: {
      status:
        activeIntegrations === integrations.length ? "Active" : "Attention",
      description: `${activeIntegrations} of ${integrations.length} connected services are active and serving the platform.`,
    },
    lastSavedAt:
      savedTimestamps.length > 0
        ? savedTimestamps.sort().at(-1) ?? null
        : null,
  };
}

/** Upserts a platform-wide setting (staff-only per RLS). */
export async function saveAppSetting(
  supabase: SupabaseClient<Database>,
  key: string,
  value: Json,
): Promise<string | null> {
  const { error } = await supabase
    .from("app_settings")
    .upsert({ key, value }, { onConflict: "key" });

  return error ? error.message : null;
}

/* ------------------------------------------------------------------ */
/* Field option definitions                                             */
/* ------------------------------------------------------------------ */

export const industryOptions = [
  { value: "higher-education", label: "Higher Education" },
  { value: "corporate", label: "Corporate Training" },
  { value: "government", label: "Government" },
  { value: "nonprofit", label: "Non-Profit" },
] as const;

export const timeZoneOptions = [
  { value: "america-new_york", label: "(GMT-05:00) Eastern Time" },
  { value: "america-chicago", label: "(GMT-06:00) Central Time" },
  { value: "america-los_angeles", label: "(GMT-08:00) Pacific Time" },
  { value: "europe-london", label: "(GMT+00:00) London" },
  { value: "africa-lagos", label: "(GMT+01:00) West Africa Time" },
] as const;

export const systemNotificationToggles = [
  {
    id: "course-completion",
    label: "Course Completion Alerts",
    description:
      "Notify managers when learners complete mandatory training modules.",
    defaultEnabled: true,
  },
  {
    id: "security-events",
    label: "Critical Security Events",
    description:
      "Immediate email notifications for multiple failed login attempts or IP anomalies.",
    defaultEnabled: true,
  },
  {
    id: "auto-enrollment",
    label: "Auto-Enrollment Confirmation",
    description:
      "Notify users automatically when they are added to a new learning path.",
    defaultEnabled: false,
  },
] as const;

export const securityPolicyToggles = [
  {
    id: "two-factor",
    label: "Require Two-Factor Authentication",
    description: "Enforce 2FA for all admin accounts across the platform.",
    defaultEnabled: true,
  },
  {
    id: "session-timeout",
    label: "Automatic Session Timeout",
    description: "Log out inactive admin sessions after 30 minutes of inactivity.",
    defaultEnabled: true,
  },
  {
    id: "ip-restriction",
    label: "IP Allowlist Enforcement",
    description: "Restrict admin access to approved corporate IP ranges only.",
    defaultEnabled: false,
  },
] as const;

/** Formats a byte count for display (MB below 1 GB, GB above). */
export function formatBytes(bytes: number) {
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${Math.round(mb)} MB`;
  return `${Math.max(Math.round(bytes / 1024), 0)} KB`;
}

/** The platform's real roles, in escalation order. */
export const platformRoles = [
  {
    role: "superadmin" as UserRole,
    name: "Super Admin",
    description:
      "Full platform access including role management, settings, and every admin module.",
    permissions: ["All modules", "Role management", "Settings", "Audit log"],
    isSystem: true,
  },
  {
    role: "admin" as UserRole,
    name: "Admin",
    description:
      "Manage courses, certificates, learners, creators, and analytics across the platform.",
    permissions: ["Course builder", "Certificates", "User management", "Creators", "Analytics"],
    isSystem: true,
  },
  {
    role: "creator" as UserRole,
    name: "Creator",
    description:
      "Create public or private courses, manage enrolled learners, and view their own analytics.",
    permissions: ["Own courses", "Own learners", "Own analytics"],
    isSystem: true,
  },
  {
    role: "learner" as UserRole,
    name: "Learner",
    description:
      "Enroll in published courses, complete lessons and quizzes, and earn certificates.",
    permissions: ["Course access", "Quizzes", "Certificates"],
    isSystem: true,
  },
] as const;
