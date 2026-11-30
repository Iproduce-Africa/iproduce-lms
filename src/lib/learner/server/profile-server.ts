import { formatDistanceToNow, format } from "date-fns";
import { deriveAchievements } from "@/lib/learner/achievements";
import type {
  LearnerProfileData,
  ProfileActivityItem,
  ProfileCompetency,
} from "@/lib/learner/profile-data";
import {
  computeStreakFromEvents,
  timezoneSlugFromPreferences,
} from "@/lib/learner/server/streak";
import { createClient } from "@/lib/supabase/server";
import { getRoleLabel } from "@/lib/auth/types";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IP";
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

function relative(dateIso: string): string {
  return formatDistanceToNow(new Date(dateIso), { addSuffix: true });
}

interface ProfileEnrollmentRow {
  progress: number;
  completed_at: string | null;
  created_at: string;
  courses: {
    id: string;
    title: string;
    categories: { name: string } | null;
  } | null;
}


export async function getLearnerProfileData(): Promise<LearnerProfileData | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const yearAgo = new Date();
  yearAgo.setDate(yearAgo.getDate() - 366);

  const [
    profileRes,
    enrollmentsRes,
    quizRes,
    certsRes,
    progressRes,
    lessonCountRes,
    activityRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "full_name, email, avatar_url, location, bio, created_at, preferences, role, creator_verification_status",
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("enrollments")
      .select(
        "progress, completed_at, created_at, courses(id, title, categories(name))",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("quiz_attempts")
      .select("score, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("issued_certificates")
      .select("id, issued_at")
      .eq("user_id", user.id),
    supabase
      .from("lesson_progress")
      .select("completed_at, lesson:lessons(title)")
      .eq("user_id", user.id)
      .order("completed_at", { ascending: false })
      .limit(3),
    supabase
      .from("lesson_progress")
      .select("lesson_id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("activity_events")
      .select("occurred_at")
      .eq("user_id", user.id)
      .gte("occurred_at", yearAgo.toISOString()),
  ]);

  const profile = profileRes.data;
  if (!profile) return null;

  const enrollments = (enrollmentsRes.data ??
    []) as unknown as ProfileEnrollmentRow[];
  const quizScores = (quizRes.data ?? []).map((row) => Number(row.score));
  const overallGrade =
    quizScores.length === 0
      ? 0
      : Math.round(
          quizScores.reduce((sum, score) => sum + score, 0) / quizScores.length,
        );
  const completedCount = enrollments.filter((row) => row.completed_at).length;
  const certificateCount = certsRes.data?.length ?? 0;
  const streakDays = computeStreakFromEvents(
    (activityRes.data ?? []).map((row) => row.occurred_at),
    timezoneSlugFromPreferences(profile.preferences),
  );

  // Average progress per course category → core competencies.
  const byCategory = new Map<string, { total: number; count: number }>();
  for (const row of enrollments) {
    const category = row.courses?.categories?.name ?? "General";
    const bucket = byCategory.get(category) ?? { total: 0, count: 0 };
    bucket.total += Number(row.progress);
    bucket.count += 1;
    byCategory.set(category, bucket);
  }
  const competencies: ProfileCompetency[] = [...byCategory.entries()]
    .map(([label, { total, count }]) => ({
      label,
      value: Math.round(total / count),
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);

  // Closest-to-done incomplete course → next milestone.
  const nearest = enrollments
    .filter((row) => !row.completed_at && row.courses)
    .sort((a, b) => Number(b.progress) - Number(a.progress))[0];

  const activity: ProfileActivityItem[] = [];
  for (const row of progressRes.data ?? []) {
    const lesson = row.lesson as unknown as { title: string } | null;
    activity.push({
      id: `lesson-${row.completed_at}`,
      title: lesson?.title ?? "Lesson completed",
      detail: "Completed Lesson",
      time: relative(row.completed_at),
      icon: "check",
      iconColor: "bg-secondary-container text-primary",
    });
  }
  if (quizRes.data?.[0]) {
    activity.push({
      id: `quiz-${quizRes.data[0].created_at}`,
      title: `Scored ${Math.round(Number(quizRes.data[0].score))}% on a quiz`,
      detail: "Quiz Attempt",
      time: relative(quizRes.data[0].created_at),
      icon: "document",
      iconColor: "bg-surface-container-high text-on-surface-variant",
    });
  }
  if (enrollments[0]?.courses) {
    activity.push({
      id: `enroll-${enrollments[0].created_at}`,
      title: enrollments[0].courses.title,
      detail: "Enrolled in Course",
      time: relative(enrollments[0].created_at),
      icon: "medal",
      iconColor: "bg-tertiary-fixed text-on-tertiary-fixed",
    });
  }

  const name = profile.full_name.trim() || profile.email.split("@")[0];

  return {
    user: {
      name,
      role: getRoleLabel(profile.role),
      location: profile.location.trim() || "Location not set",
      memberSince: format(new Date(profile.created_at), "MMM yyyy"),
      avatarInitials: getInitials(name),
      avatarUrl: profile.avatar_url,
      bio: profile.bio,
      verifiedCreator:
        profile.role === "creator" &&
        profile.creator_verification_status === "approved",
    },
    stats: {
      totalCourses: enrollments.length,
      earnedCertificates: certificateCount,
      overallGrade,
    },
    badges: deriveAchievements({
      lessonsCompleted: lessonCountRes.count ?? 0,
      coursesCompleted: completedCount,
      coursesEnrolled: enrollments.length,
      certificatesEarned: certificateCount,
      quizAverage: overallGrade,
      quizAttempts: quizScores.length,
      streakDays,
    }),
    competencies,
    milestone: nearest?.courses
      ? {
          title: "Next Milestone",
          description: `You're ${100 - Math.round(Number(nearest.progress))}% away from completing "${nearest.courses.title}"`,
          buttonLabel: "Resume Course",
          href: `/learner/courses/${nearest.courses.id}/learn`,
        }
      : null,
    activity: activity.slice(0, 4),
  };
}
