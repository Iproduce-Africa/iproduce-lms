import { formatDistanceToNowStrict } from "date-fns";
import {
  DEFAULT_COURSE_IMAGE,
  type AdminDashboardData,
  type AdminDashboardStats,
} from "@/lib/admin/dashboard-data";
import { buildEngagementHeatmapCells } from "@/lib/admin/engagement-heatmap-data";
import { formatPercentChange } from "@/lib/admin/metrics";
import { createClient } from "@/lib/supabase/server";

interface RawDashboardStats {
  total_users: number;
  total_users_prev_week: number;
  active_learners: number;
  active_learners_prev: number;
  completion_rate: number;
}

function healthStatusLabel(completionRate: number) {
  if (completionRate >= 75) return "Excellent";
  if (completionRate >= 50) return "Good";
  if (completionRate >= 25) return "Fair";
  return "Needs Attention";
}

function toStats(raw: RawDashboardStats): AdminDashboardStats {
  const completion = Math.min(Math.max(raw.completion_rate, 0), 100);

  return {
    totalUsers: {
      value: raw.total_users.toLocaleString(),
      change: formatPercentChange(raw.total_users, raw.total_users_prev_week),
    },
    activeLearners: {
      value: raw.active_learners.toLocaleString(),
      change: formatPercentChange(raw.active_learners, raw.active_learners_prev),
    },
    completion: {
      value: `${completion}%`,
      progress: completion,
      healthStatus: healthStatusLabel(completion),
      healthProgress: completion,
    },
  };
}

/** Loads all admin dashboard data (staff-only; RPCs enforce the role). */
export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const supabase = await createClient();

  const [statsRes, coursesRes, heatmapRes] = await Promise.all([
    supabase.rpc("admin_dashboard_stats"),
    supabase
      .from("courses")
      .select(
        "id, title, instructor_name, status, thumbnail_url, enrollment_count, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(3),
    supabase.rpc("admin_engagement_heatmap"),
  ]);

  const firstError = statsRes.error ?? coursesRes.error ?? heatmapRes.error;
  if (firstError) {
    throw new Error(
      `Failed to load admin dashboard data: ${firstError.message}. ` +
        "Make sure the content migration (supabase/migrations/20260712090000_content.sql) has been run.",
    );
  }

  const recentCourses = (coursesRes.data ?? []).map((course) => ({
    id: course.id,
    name: course.title,
    instructor: course.instructor_name,
    status: course.status,
    enrollment: course.enrollment_count,
  }));

  const mobileUploads = (coursesRes.data ?? []).map((course) => ({
    id: course.id,
    title: course.title,
    meta: `Uploaded ${formatDistanceToNowStrict(new Date(course.created_at), {
      addSuffix: true,
    })} • ${course.instructor_name}`,
    status: course.status,
    image: course.thumbnail_url || DEFAULT_COURSE_IMAGE,
  }));

  return {
    stats: toStats(statsRes.data as unknown as RawDashboardStats),
    recentCourses,
    mobileUploads,
    heatmapCells: buildEngagementHeatmapCells(heatmapRes.data ?? []),
  };
}
