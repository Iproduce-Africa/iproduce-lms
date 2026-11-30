import { formatDistanceToNowStrict } from "date-fns";
import { DEFAULT_COURSE_IMAGE } from "@/lib/admin/dashboard-data";
import { formatPercentChange } from "@/lib/admin/metrics";
import { createClient } from "@/lib/supabase/server";

export interface CreatorDashboardStats {
  totalCourses: { value: string };
  publishedCourses: { value: string };
  learners: { value: string; change: string };
  completion: { value: string; progress: number };
}

export interface CreatorRecentCourse {
  id: string;
  title: string;
  status: "draft" | "published";
  enrollment: number;
  image: string;
  updated: string;
  publicListing: boolean;
}

export interface CreatorDashboardData {
  stats: CreatorDashboardStats;
  recentCourses: CreatorRecentCourse[];
}

interface RawCreatorStats {
  total_courses: number;
  published_courses: number;
  total_learners: number;
  total_learners_prev_week: number;
  completion_rate: number;
}

export async function getCreatorDashboardData(): Promise<CreatorDashboardData> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("You need to be signed in.");
  }

  const [statsRes, coursesRes] = await Promise.all([
    supabase.rpc("creator_dashboard_stats"),
    supabase
      .from("courses")
      .select(
        "id, title, status, thumbnail_url, enrollment_count, updated_at, public_listing",
      )
      .eq("created_by", user.id)
      .order("updated_at", { ascending: false })
      .limit(6),
  ]);

  const firstError = statsRes.error ?? coursesRes.error;
  if (firstError) {
    throw new Error(
      `Failed to load creator dashboard: ${firstError.message}. ` +
        "Make sure supabase/migrations/20260819140100_creator_role.sql has been run.",
    );
  }

  const raw = statsRes.data as unknown as RawCreatorStats;
  const completion = Math.min(Math.max(Number(raw.completion_rate ?? 0), 0), 100);

  return {
    stats: {
      totalCourses: { value: Number(raw.total_courses ?? 0).toLocaleString() },
      publishedCourses: {
        value: Number(raw.published_courses ?? 0).toLocaleString(),
      },
      learners: {
        value: Number(raw.total_learners ?? 0).toLocaleString(),
        change: formatPercentChange(
          Number(raw.total_learners ?? 0),
          Number(raw.total_learners_prev_week ?? 0),
        ),
      },
      completion: {
        value: `${completion}%`,
        progress: completion,
      },
    },
    recentCourses: (coursesRes.data ?? []).map((course) => ({
      id: course.id,
      title: course.title,
      status: course.status,
      enrollment: course.enrollment_count,
      image: course.thumbnail_url || DEFAULT_COURSE_IMAGE,
      publicListing: course.public_listing,
      updated: formatDistanceToNowStrict(new Date(course.updated_at), {
        addSuffix: true,
      }),
    })),
  };
}
