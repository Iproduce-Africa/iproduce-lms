import { formatDistanceToNowStrict } from "date-fns";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getStaffRoleLabel } from "@/lib/auth/types";
import type { Database } from "@/lib/supabase/database.types";

export type AdminDepartmentStatus = "active" | "maintenance";

export type AdminDepartmentIcon =
  | "science"
  | "business"
  | "humanities"
  | "engineering";

export interface AdminProfileStat {
  id: string;
  label: string;
  value: string;
  icon: "courses" | "students" | "certifications";
}

export interface AdminManagedDepartment {
  id: string;
  name: string;
  courses: number;
  instructors: number;
  utilization: number;
  status: AdminDepartmentStatus;
  icon: AdminDepartmentIcon;
}

export interface AdminActivityEntry {
  id: string;
  title: string;
  description: string;
  timestamp: string;
}

export interface AdminProfileData {
  adminName: string;
  roleLabel: string;
  description: string;
  healthPercent: number;
  healthLabel: string;
  stats: AdminProfileStat[];
  departments: AdminManagedDepartment[];
  activityLog: AdminActivityEntry[];
  statusCard: { title: string; message: string };
}

interface RawProfileOverview {
  total_courses: number;
  published_courses: number;
  active_students: number;
  certificates_issued: number;
  completion_rate: number;
  total_enrollments: number;
  departments: {
    name: string;
    slug: string;
    courses: number;
    instructors: number;
    enrollments: number;
    published_courses: number;
  }[];
}

const departmentIconCycle: AdminDepartmentIcon[] = [
  "science",
  "business",
  "humanities",
  "engineering",
];

function healthLabel(percent: number) {
  if (percent >= 75) return "Optimal Performance";
  if (percent >= 50) return "Good";
  if (percent >= 25) return "Fair";
  return "Needs Attention";
}

/** Loads the signed-in admin's identity + platform aggregates. */
export async function fetchAdminProfileData(
  supabase: SupabaseClient<Database>,
): Promise<AdminProfileData> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [profileRes, overviewRes, logsRes] = await Promise.all([
    user
      ? supabase
          .from("profiles")
          .select("full_name, role, bio")
          .eq("id", user.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.rpc("admin_profile_overview"),
    supabase
      .from("audit_logs")
      .select("id, user_label, event_type, created_at")
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  if (overviewRes.error) {
    throw new Error(
      `Failed to load profile overview: ${overviewRes.error.message}. ` +
        "Make sure the profile/settings migration (supabase/migrations/20260712150000_profile_settings.sql) has been run.",
    );
  }

  const raw = overviewRes.data as unknown as RawProfileOverview;
  const completion = Math.min(Math.max(raw.completion_rate, 0), 100);
  const totalEnrollments = Math.max(raw.total_enrollments, 1);

  return {
    adminName: profileRes.data?.full_name?.trim() || "Administrator",
    roleLabel: profileRes.data
      ? getStaffRoleLabel(profileRes.data.role)
      : "Administrator",
    description:
      profileRes.data?.bio?.trim() ||
      "Driving academic excellence through strategic oversight and platform optimization.",
    healthPercent: Math.round(completion),
    healthLabel: healthLabel(completion),
    stats: [
      {
        id: "courses",
        label: "Total Courses",
        value: raw.total_courses.toLocaleString(),
        icon: "courses",
      },
      {
        id: "students",
        label: "Active Students",
        value: raw.active_students.toLocaleString(),
        icon: "students",
      },
      {
        id: "certifications",
        label: "Certifications Issued",
        value: raw.certificates_issued.toLocaleString(),
        icon: "certifications",
      },
    ],
    departments: (raw.departments ?? []).map((department, index) => ({
      id: department.slug,
      name: department.name,
      courses: department.courses,
      instructors: department.instructors,
      utilization: Math.round(
        (department.enrollments / totalEnrollments) * 100,
      ),
      status: department.published_courses > 0 ? "active" : "maintenance",
      icon: departmentIconCycle[index % departmentIconCycle.length],
    })),
    activityLog: (logsRes.data ?? []).map((log) => ({
      id: String(log.id),
      title: log.event_type,
      description: log.user_label,
      timestamp: formatDistanceToNowStrict(new Date(log.created_at), {
        addSuffix: true,
      }),
    })),
    statusCard: {
      title: "Platform Status",
      message: `${raw.published_courses.toLocaleString()} published course${
        raw.published_courses === 1 ? "" : "s"
      } live with ${(raw.total_enrollments ?? 0).toLocaleString()} enrollment${
        raw.total_enrollments === 1 ? "" : "s"
      } and ${raw.certificates_issued.toLocaleString()} certificate${
        raw.certificates_issued === 1 ? "" : "s"
      } issued.`,
    },
  };
}
