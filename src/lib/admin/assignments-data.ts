import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

export interface AdminAssignmentItem {
  id: string;
  title: string;
  courseId: string;
  courseTitle: string;
  moduleTitle: string;
  questionCount: number;
  updatedAt: string;
}

export interface AdminAssignmentsData {
  assignments: AdminAssignmentItem[];
}

/** Lists quiz lessons across courses for the admin assignments screen. */
export async function fetchAdminAssignments(
  supabase: SupabaseClient<Database>,
): Promise<AdminAssignmentsData> {
  const { data, error } = await supabase
    .from("lessons")
    .select(
      `
      id,
      title,
      quiz_questions,
      updated_at,
      modules!inner (
        title,
        courses!inner (
          id,
          title
        )
      )
    `,
    )
    .eq("type", "quiz")
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(
      `Failed to load assignments: ${error.message}. ` +
        "Make sure the content/curriculum migrations have been run.",
    );
  }

  const assignments: AdminAssignmentItem[] = (data ?? []).map((row) => {
    const moduleRow = row.modules as unknown as {
      title: string;
      courses: { id: string; title: string };
    };
    const questions = Array.isArray(row.quiz_questions)
      ? row.quiz_questions
      : [];

    return {
      id: row.id,
      title: row.title,
      courseId: moduleRow.courses.id,
      courseTitle: moduleRow.courses.title,
      moduleTitle: moduleRow.title,
      questionCount: questions.length,
      updatedAt: row.updated_at,
    };
  });

  return { assignments };
}
