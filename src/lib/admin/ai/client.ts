import type { CourseBuilderCurriculum } from "@/lib/admin/course-curriculum";
import type { QuizQuestion } from "@/lib/admin/quiz-lesson";

async function readErrorMessage(response: Response) {
  try {
    const payload = (await response.json()) as { error?: string };
    if (payload?.error) return payload.error;
  } catch {
    // ignore
  }
  return `Request failed (${response.status}).`;
}

export async function generateCurriculumFromSyllabus({
  file,
  courseTitle,
  courseDescription,
}: {
  file: File;
  courseTitle?: string;
  courseDescription?: string;
}): Promise<
  { ok: true; curriculum: CourseBuilderCurriculum } | { ok: false; error: string }
> {
  const formData = new FormData();
  formData.append("file", file);
  if (courseTitle) formData.append("courseTitle", courseTitle);
  if (courseDescription) formData.append("courseDescription", courseDescription);

  try {
    const response = await fetch("/api/admin/ai/generate-curriculum", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      return { ok: false, error: await readErrorMessage(response) };
    }

    const payload = (await response.json()) as {
      curriculum?: CourseBuilderCurriculum;
    };

    if (!payload.curriculum?.modules?.length) {
      return { ok: false, error: "No curriculum was returned." };
    }

    return { ok: true, curriculum: payload.curriculum };
  } catch {
    return { ok: false, error: "Network error. Try again." };
  }
}

export async function generateFieldText({
  prompt,
  fieldHint,
  existingContent,
}: {
  prompt: string;
  fieldHint: string;
  existingContent?: string;
}): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  try {
    const response = await fetch("/api/admin/ai/generate-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, fieldHint, existingContent }),
    });

    if (!response.ok) {
      return { ok: false, error: await readErrorMessage(response) };
    }

    const payload = (await response.json()) as { text?: string };
    if (typeof payload.text !== "string" || !payload.text.trim()) {
      return { ok: false, error: "No content was returned." };
    }

    return { ok: true, text: payload.text };
  } catch {
    return { ok: false, error: "Network error. Try again." };
  }
}

/**
 * Quizzes assess a whole module: every teaching lesson in it goes to the
 * model, so one quiz can cover the module instead of repeating the same
 * concepts across per-lesson quizzes.
 */
export async function generateModuleQuiz({
  courseTitle,
  moduleTitle,
  lessons,
  questionCount,
}: {
  courseTitle?: string;
  moduleTitle: string;
  lessons: Array<{
    title: string;
    type: string;
    content: string;
    /** Uploaded file for the lesson — read by the model when we host it. */
    assetUrl?: string;
    videoUrl?: string;
  }>;
  questionCount?: number;
}): Promise<
  { ok: true; questions: QuizQuestion[] } | { ok: false; error: string }
> {
  try {
    const response = await fetch("/api/admin/ai/generate-quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseTitle,
        moduleTitle,
        lessons,
        questionCount,
      }),
    });

    if (!response.ok) {
      return { ok: false, error: await readErrorMessage(response) };
    }

    const payload = (await response.json()) as { questions?: QuizQuestion[] };
    if (!Array.isArray(payload.questions) || payload.questions.length === 0) {
      return { ok: false, error: "No quiz questions were returned." };
    }

    return { ok: true, questions: payload.questions };
  } catch {
    return { ok: false, error: "Network error. Try again." };
  }
}
