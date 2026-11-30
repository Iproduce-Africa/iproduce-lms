import type {
  Assignment,
  LearnerAssignmentsData,
} from "@/lib/learner/assignments-data";
import { createClient } from "@/lib/supabase/server";

interface AssignmentEnrollmentRow {
  courses: {
    id: string;
    title: string;
    modules: Array<{
      title: string;
      position: number;
      lessons: Array<{
        id: string;
        title: string;
        type: string;
        position: number;
        quiz_questions: unknown;
      }>;
    }>;
  } | null;
}

/**
 * The learner's assignments are the quiz lessons across their enrolled
 * courses (matching the admin assignments screen), with status and
 * grades derived from their auto-graded attempts.
 */
export async function getLearnerAssignments(): Promise<LearnerAssignmentsData> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { assignments: [], averageGrade: null };

  const [enrollmentsRes, attemptsRes] = await Promise.all([
    supabase
      .from("enrollments")
      .select(
        "courses(id, title, modules(title, position, lessons(id, title, type, position, quiz_questions)))",
      )
      .eq("user_id", user.id),
    supabase
      .from("quiz_attempts")
      .select("lesson_id, score")
      .eq("user_id", user.id),
  ]);

  // Best score and attempt count per quiz lesson.
  const bestScores = new Map<string, { best: number; attempts: number }>();
  for (const attempt of attemptsRes.data ?? []) {
    const entry = bestScores.get(attempt.lesson_id);
    const score = Number(attempt.score);
    if (!entry) {
      bestScores.set(attempt.lesson_id, { best: score, attempts: 1 });
    } else {
      entry.best = Math.max(entry.best, score);
      entry.attempts += 1;
    }
  }

  const assignments: Assignment[] = [];
  const rows = (enrollmentsRes.data ??
    []) as unknown as AssignmentEnrollmentRow[];

  for (const row of rows) {
    const course = row.courses;
    if (!course) continue;

    const modules = [...course.modules].sort((a, b) => a.position - b.position);
    for (const courseModule of modules) {
      const lessons = [...courseModule.lessons].sort(
        (a, b) => a.position - b.position,
      );
      for (const lesson of lessons) {
        if (lesson.type !== "quiz") continue;

        const questionCount = Array.isArray(lesson.quiz_questions)
          ? lesson.quiz_questions.length
          : 0;
        const attempt = bestScores.get(lesson.id);

        assignments.push({
          id: lesson.id,
          courseId: course.id,
          lessonId: lesson.id,
          title: lesson.title,
          course: course.title,
          moduleTitle: courseModule.title,
          questionCount,
          status: attempt ? "graded" : "pending",
          grade: attempt ? `${Math.round(attempt.best)}%` : undefined,
          attempts: attempt?.attempts ?? 0,
        });
      }
    }
  }

  // Pending first, then graded.
  assignments.sort((a, b) => {
    if (a.status === b.status) return 0;
    return a.status === "pending" ? -1 : 1;
  });

  const gradedScores = assignments
    .filter((assignment) => assignment.grade)
    .map((assignment) => Number.parseInt(assignment.grade!, 10));

  return {
    assignments,
    averageGrade:
      gradedScores.length === 0
        ? null
        : Math.round(
            gradedScores.reduce((sum, score) => sum + score, 0) /
              gradedScores.length,
          ),
  };
}
