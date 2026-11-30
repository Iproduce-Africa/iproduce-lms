import { createClient } from "@/lib/supabase/server";

export interface CreatorLearnerRow {
  enrollmentId: string;
  userId: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  courseId: string;
  courseTitle: string;
  progress: number;
  completedAt: string | null;
  enrolledAt: string;
}

export async function getCreatorLearners(): Promise<CreatorLearnerRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("creator_course_learners");

  if (error) {
    throw new Error(
      `Failed to load learners: ${error.message}. ` +
        "Make sure the creator-role migration has been run.",
    );
  }

  return (data ?? []).map((row) => ({
    enrollmentId: row.enrollment_id,
    userId: row.user_id,
    name: row.full_name.trim() || row.email,
    email: row.email,
    avatarUrl: row.avatar_url,
    courseId: row.course_id,
    courseTitle: row.course_title,
    progress: Number(row.progress ?? 0),
    completedAt: row.completed_at,
    enrolledAt: row.enrolled_at,
  }));
}
