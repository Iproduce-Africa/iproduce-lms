import {
  formatTotalDuration,
  parseDurationSeconds,
  resolveCategorySlug,
  resolveCourseImage,
} from "@/lib/learner/server/course-mapping";
import {
  computeStreak,
  dayKeyForTimezoneSlug,
  timezoneSlugFromPreferences,
} from "@/lib/learner/server/streak";
import { createClient } from "@/lib/supabase/server";

export interface DashboardEnrolledCourse {
  id: string;
  title: string;
  image: string;
  lessons: number;
  progress: number;
  status: "In Progress" | "Completed" | "Not Started";
  /** Title of the next incomplete lesson's module, if any. */
  nextModule: string | null;
  /** Id of the next incomplete lesson, if any. */
  nextLessonId: string | null;
  nextLessonTitle: string | null;
  enrolledAt: string;
  updatedAt: string;
}

export interface DashboardTask {
  id: string;
  title: string;
  due: string;
  accent: string;
  href: string;
}

export interface DashboardStats {
  completedCourses: number;
  streakDays: number;
  hoursLearned: number;
  certificates: number;
}

export interface DashboardActivity {
  days: string[];
  /** Learning sessions recorded per day over the last 7 days. */
  sessions: number[];
  totalSessions: number;
  changePercent: number;
}

export interface LearnerDashboardData {
  courses: DashboardEnrolledCourse[];
  continueLearning: DashboardEnrolledCourse | null;
  tasks: DashboardTask[];
  stats: DashboardStats;
  activity: DashboardActivity;
}

interface EnrollmentRowJoined {
  progress: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  courses: {
    id: string;
    title: string;
    thumbnail_url: string | null;
    categories: { slug: string } | null;
    modules: Array<{
      id: string;
      title: string;
      position: number;
      lessons: Array<{
        id: string;
        title: string;
        position: number;
        duration: string;
      }>;
    }>;
  } | null;
}


export async function getLearnerDashboardData(): Promise<LearnerDashboardData> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      courses: [],
      continueLearning: null,
      tasks: [],
      stats: { completedCourses: 0, streakDays: 0, hoursLearned: 0, certificates: 0 },
      activity: { days: [], sessions: [], totalSessions: 0, changePercent: 0 },
    };
  }

  // A year of events so long streaks aren't silently capped.
  const yearAgo = new Date();
  yearAgo.setDate(yearAgo.getDate() - 366);

  const [enrollmentsRes, progressRes, activityRes, certificatesRes, profileRes] =
    await Promise.all([
      supabase
        .from("enrollments")
        .select(
          "progress, completed_at, created_at, updated_at, " +
            "courses(id, title, thumbnail_url, categories(slug), " +
            "modules(id, title, position, lessons(id, title, position, duration)))",
        )
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false }),
      supabase
        .from("lesson_progress")
        .select("lesson_id")
        .eq("user_id", user.id),
      supabase
        .from("activity_events")
        .select("occurred_at")
        .eq("user_id", user.id)
        .gte("occurred_at", yearAgo.toISOString()),
      supabase
        .from("issued_certificates")
        .select("id")
        .eq("user_id", user.id),
      supabase
        .from("profiles")
        .select("preferences")
        .eq("id", user.id)
        .maybeSingle(),
    ]);

  const dayKey = dayKeyForTimezoneSlug(
    timezoneSlugFromPreferences(profileRes.data?.preferences),
  );

  const completedLessonIds = new Set(
    (progressRes.data ?? []).map((row) => row.lesson_id),
  );

  let hoursLearnedSeconds = 0;
  const courses: DashboardEnrolledCourse[] = [];

  for (const row of (enrollmentsRes.data ?? []) as unknown as EnrollmentRowJoined[]) {
    const course = row.courses;
    if (!course) continue;

    const modules = [...course.modules].sort((a, b) => a.position - b.position);
    const flatLessons = modules.flatMap((module) =>
      [...module.lessons]
        .sort((a, b) => a.position - b.position)
        .map((lesson) => ({ lesson, module })),
    );

    for (const { lesson } of flatLessons) {
      if (completedLessonIds.has(lesson.id)) {
        hoursLearnedSeconds += parseDurationSeconds(lesson.duration);
      }
    }

    const nextEntry = flatLessons.find(
      ({ lesson }) => !completedLessonIds.has(lesson.id),
    );
    const progress = Math.round(Number(row.progress));

    courses.push({
      id: course.id,
      title: course.title,
      image: resolveCourseImage(
        course.thumbnail_url,
        resolveCategorySlug(course.categories?.slug),
      ),
      lessons: flatLessons.length,
      progress,
      status: row.completed_at
        ? "Completed"
        : progress > 0
          ? "In Progress"
          : "Not Started",
      nextModule: nextEntry ? nextEntry.module.title : null,
      nextLessonId: nextEntry ? nextEntry.lesson.id : null,
      nextLessonTitle: nextEntry ? nextEntry.lesson.title : null,
      enrolledAt: row.created_at,
      updatedAt: row.updated_at,
    });
  }

  const continueLearning =
    courses.find((course) => course.status === "In Progress") ??
    courses.find((course) => course.status === "Not Started") ??
    null;

  const tasks: DashboardTask[] = courses
    .filter((course) => course.nextLessonId && course.status !== "Completed")
    .slice(0, 3)
    .map((course, index) => ({
      id: `${course.id}-${course.nextLessonId}`,
      title: `${course.nextLessonTitle} · ${course.title}`,
      due: `${course.progress}% complete — keep going`,
      accent: index === 0 ? "border-l-error" : "border-l-tertiary-container",
      href: `/learner/courses/${course.id}/learn?lesson=${course.nextLessonId}`,
    }));

  // Activity buckets: last 7 days vs the 7 before, plus the streak.
  const activityDates = (activityRes.data ?? []).map(
    (row) => new Date(row.occurred_at),
  );
  const activityDays = new Set(activityDates.map((date) => dayKey(date)));

  const days: string[] = [];
  const sessions: number[] = [];
  let previousWindow = 0;
  for (let offset = 13; offset >= 0; offset -= 1) {
    const day = new Date();
    day.setDate(day.getDate() - offset);
    const key = dayKey(day);
    const count = activityDates.filter((date) => dayKey(date) === key).length;
    if (offset <= 6) {
      days.push(
        day.toLocaleDateString("en-US", { weekday: "narrow" }),
      );
      sessions.push(count);
    } else {
      previousWindow += count;
    }
  }
  const totalSessions = sessions.reduce((sum, count) => sum + count, 0);
  const changePercent =
    previousWindow === 0
      ? totalSessions > 0
        ? 100
        : 0
      : Math.round(((totalSessions - previousWindow) / previousWindow) * 100);

  return {
    courses,
    continueLearning,
    tasks,
    stats: {
      completedCourses: courses.filter((c) => c.status === "Completed").length,
      streakDays: computeStreak(activityDays, dayKey),
      hoursLearned:
        Math.round((hoursLearnedSeconds / 3600) * 10) / 10,
      certificates: certificatesRes.data?.length ?? 0,
    },
    activity: { days, sessions, totalSessions, changePercent },
  };
}

export function formatHoursLearned(hours: number): string {
  return formatTotalDuration(Math.round(hours * 3600));
}
