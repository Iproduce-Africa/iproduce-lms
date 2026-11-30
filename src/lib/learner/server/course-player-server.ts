import {
  lessonTypeLabels,
  type CoursePlayerData,
  type CoursePlayerLessonDetail,
  type CoursePlayerModule,
  type CoursePlayerResource,
} from "@/lib/learner/course-player-data";
import {
  parseQuizQuestions,
  sanitizeQuizQuestions,
  QUIZ_PASS_THRESHOLD,
} from "@/lib/learner/quiz-grading";
import {
  resolveCategorySlug,
  resolveCourseImage,
} from "@/lib/learner/server/course-mapping";
import { sanitizeRichTextHtml } from "@/lib/rich-text-content.server";
import { createClient } from "@/lib/supabase/server";
import type { LessonType } from "@/lib/supabase/database.types";

interface PlayerLessonRow {
  id: string;
  title: string;
  type: LessonType;
  position: number;
  duration: string;
  description: string;
  video_url: string;
  asset_url: string;
  quiz_questions: unknown;
}

interface PlayerModuleRow {
  id: string;
  title: string;
  position: number;
  lessons: PlayerLessonRow[];
}

interface PlayerCourseRow {
  id: string;
  title: string;
  thumbnail_url: string | null;
  sequential_progression: boolean;
  categories: { name: string; slug: string } | null;
  modules: PlayerModuleRow[];
}

const PLAYER_COURSE_SELECT =
  "id, title, thumbnail_url, sequential_progression, categories(name, slug), " +
  "modules(id, title, position, lessons(id, title, type, position, duration, description, video_url, asset_url, quiz_questions))";

export type LearnerPlayerResult =
  | { status: "ok"; data: CoursePlayerData }
  | { status: "not-found" }
  | { status: "not-enrolled" };

function formatLessonDuration(duration: string): string {
  const match = /^(\d+):(\d{1,2})$/.exec(duration.trim());
  if (!match) return "Self-paced";
  const minutes = Number(match[1]);
  return minutes <= 1 ? "1 Minute" : `${minutes} Minutes`;
}

function buildResources(lesson: PlayerLessonRow): CoursePlayerResource[] {
  if (!lesson.asset_url) return [];
  const isPdf = lesson.type === "pdf" || lesson.asset_url.endsWith(".pdf");
  return [
    {
      id: `${lesson.id}-asset`,
      title: isPdf ? `${lesson.title}.pdf` : lesson.title,
      type: isPdf ? "pdf" : "link",
      url: lesson.asset_url,
    },
  ];
}

/**
 * Full player payload for an enrolled learner: curriculum with per-lesson
 * completion, the resolved current lesson, and sanitized quiz questions
 * (correct answers never leave the server).
 */
export async function getLearnerCoursePlayer(
  courseId: string,
  requestedLessonId?: string,
): Promise<LearnerPlayerResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "not-enrolled" };

  const [courseRes, enrollmentRes, profileRes] = await Promise.all([
    supabase
      .from("courses")
      .select(PLAYER_COURSE_SELECT)
      .eq("id", courseId)
      .eq("status", "published")
      .maybeSingle(),
    supabase
      .from("enrollments")
      .select("progress")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("preferences")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  const preferences =
    profileRes.data?.preferences &&
    typeof profileRes.data.preferences === "object" &&
    !Array.isArray(profileRes.data.preferences)
      ? (profileRes.data.preferences as Record<string, boolean | string>)
      : {};
  // Settings → Preferences → "Autoplay next lesson" (default on).
  const autoplayNext =
    typeof preferences.autoplay === "boolean" ? preferences.autoplay : true;

  if (courseRes.error || !courseRes.data) return { status: "not-found" };
  if (!enrollmentRes.data) return { status: "not-enrolled" };

  const course = courseRes.data as unknown as PlayerCourseRow;

  const modules = [...course.modules]
    .sort((a, b) => a.position - b.position)
    .map((module) => ({
      ...module,
      lessons: [...module.lessons].sort((a, b) => a.position - b.position),
    }));

  const flatLessons = modules.flatMap((module) =>
    module.lessons.map((lesson) => ({ lesson, module })),
  );
  if (flatLessons.length === 0) return { status: "not-found" };

  const { data: progressRows } = await supabase
    .from("lesson_progress")
    .select("lesson_id")
    .eq("user_id", user.id)
    .eq("course_id", courseId);
  const completedIds = new Set(
    (progressRows ?? []).map((row) => row.lesson_id),
  );

  // Sequential courses lock every lesson after the first incomplete one.
  // Completed lessons always stay open for review, even if an earlier
  // lesson is somehow incomplete (e.g. content added mid-course).
  const lockedIds = new Set<string>();
  if (course.sequential_progression) {
    let allPreviousComplete = true;
    for (const { lesson } of flatLessons) {
      const done = completedIds.has(lesson.id);
      if (!allPreviousComplete && !done) lockedIds.add(lesson.id);
      allPreviousComplete = allPreviousComplete && done;
    }
  }

  // Requested lesson (unless locked), else the first incomplete one, else
  // the last lesson. The first incomplete lesson is never locked.
  const currentEntry =
    flatLessons.find(
      ({ lesson }) =>
        lesson.id === requestedLessonId && !lockedIds.has(lesson.id),
    ) ??
    flatLessons.find(({ lesson }) => !completedIds.has(lesson.id)) ??
    flatLessons[flatLessons.length - 1];
  const currentIndex = flatLessons.findIndex(
    ({ lesson }) => lesson.id === currentEntry.lesson.id,
  );
  const previous = currentIndex > 0 ? flatLessons[currentIndex - 1] : null;
  const next =
    currentIndex < flatLessons.length - 1
      ? flatLessons[currentIndex + 1]
      : null;

  const current = currentEntry.lesson;
  const categorySlug = resolveCategorySlug(course.categories?.slug);

  let quiz: CoursePlayerLessonDetail["quiz"] = null;
  if (current.type === "quiz") {
    const questions = parseQuizQuestions(current.quiz_questions);
    const { data: attempts } = await supabase
      .from("quiz_attempts")
      .select("score")
      .eq("user_id", user.id)
      .eq("lesson_id", current.id)
      .order("score", { ascending: false })
      .limit(1);

    quiz = {
      questions: sanitizeQuizQuestions(questions),
      lastScore: attempts?.[0]?.score ?? null,
      passThreshold: QUIZ_PASS_THRESHOLD,
    };
  }

  const lessonDetail: CoursePlayerLessonDetail = {
    id: current.id,
    title: current.title,
    category: course.categories?.name ?? "General",
    duration: formatLessonDuration(current.duration),
    type: lessonTypeLabels[current.type],
    lessonType: current.type,
    videoUrl: current.video_url,
    assetUrl: current.asset_url,
    videoImage: resolveCourseImage(course.thumbnail_url, categorySlug),
    // Staff write this straight to Supabase from the browser, so it is only
    // trustworthy once it has been through the allowlist.
    descriptionHtml: sanitizeRichTextHtml(current.description),
    completed: completedIds.has(current.id),
    resources: buildResources(current),
    quiz,
    previousLesson: previous
      ? { id: previous.lesson.id, title: previous.lesson.title }
      : null,
    nextLesson: next ? { id: next.lesson.id, title: next.lesson.title } : null,
  };

  const playerModules: CoursePlayerModule[] = modules.map((module, index) => ({
    id: module.id,
    label: `Module ${index + 1}`,
    title: module.title,
    active: module.id === currentEntry.module.id,
    locked:
      module.lessons.length > 0 &&
      module.lessons.every((lesson) => lockedIds.has(lesson.id)),
    lessons: module.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      type: lesson.type,
      completed: completedIds.has(lesson.id),
      current: lesson.id === current.id,
      locked: lockedIds.has(lesson.id),
    })),
  }));

  const moduleIndex = modules.findIndex(
    (module) => module.id === currentEntry.module.id,
  );

  return {
    status: "ok",
    data: {
      courseId: course.id,
      courseTitle: course.title,
      autoplayNext,
      progress: Math.round(Number(enrollmentRes.data.progress)),
      modules: playerModules,
      breadcrumb: {
        course: course.title,
        module: `Module ${moduleIndex + 1}: ${currentEntry.module.title}`,
        lesson: current.title,
      },
      lesson: lessonDetail,
    },
  };
}
