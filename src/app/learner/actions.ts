"use server";

import { revalidatePath } from "next/cache";
import {
  gradeQuiz,
  parseQuizQuestions,
  type QuizAnswers,
  type QuizGradingResult,
} from "@/lib/learner/quiz-grading";
import { getEffectivePrice } from "@/lib/learner/server/course-mapping";
import { isCourseOwnerActive } from "@/lib/learner/server/active-authors";
import { createClient } from "@/lib/supabase/server";
import type { CourseRow } from "@/lib/supabase/database.types";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

async function requireActionUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("You need to be signed in.");
  return { supabase, user };
}

function revalidateLearner() {
  revalidatePath("/learner", "layout");
}

async function getEnrollableCourse(
  supabase: Awaited<ReturnType<typeof createClient>>,
  courseId: string,
): Promise<CourseRow> {
  const { data: course, error } = await supabase
    .from("courses")
    .select("*")
    .eq("id", courseId)
    .eq("status", "published")
    .maybeSingle();

  if (error || !course) throw new Error("This course is not available.");
  if (course.admin_disabled) {
    throw new Error("This course is not available.");
  }
  const ownerActive = await isCourseOwnerActive(supabase, course.created_by);
  if (!ownerActive) {
    throw new Error("This course is not available.");
  }
  if (!course.allow_enrollment) {
    throw new Error("Enrollment is currently closed for this course.");
  }
  if (course.max_students > 0 && course.enrollment_count >= course.max_students) {
    throw new Error("This course has reached its enrollment limit.");
  }
  return course;
}

async function insertEnrollment(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  courseId: string,
) {
  const { error } = await supabase
    .from("enrollments")
    .insert({ user_id: userId, course_id: courseId });
  // Unique violation means already enrolled — that's fine.
  if (error && error.code !== "23505") {
    throw new Error(`Enrollment failed: ${error.message}`);
  }
}

function toActionError(error: unknown): { ok: false; error: string } {
  return {
    ok: false,
    error:
      error instanceof Error ? error.message : "Something went wrong. Try again.",
  };
}

// ---------------------------------------------------------------------------
// Library: favorites & cart
// ---------------------------------------------------------------------------

export async function toggleFavoriteAction(
  courseId: string,
): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireActionUser();
    const { data: existing } = await supabase
      .from("favorites")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .maybeSingle();

    if (existing) {
      await supabase.from("favorites").delete().eq("id", existing.id);
    } else {
      const { error } = await supabase
        .from("favorites")
        .insert({ user_id: user.id, course_id: courseId });
      if (error && error.code !== "23505") throw new Error(error.message);
    }
    return { ok: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function addToCartAction(courseId: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireActionUser();
    const { error } = await supabase
      .from("cart_items")
      .insert({ user_id: user.id, course_id: courseId });
    if (error && error.code !== "23505") throw new Error(error.message);
    return { ok: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function removeFromCartAction(
  courseId: string,
): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireActionUser();
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", user.id)
      .eq("course_id", courseId);
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (error) {
    return toActionError(error);
  }
}

// ---------------------------------------------------------------------------
// Enrollment & checkout
// ---------------------------------------------------------------------------

export async function enrollFreeAction(courseId: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireActionUser();
    const course = await getEnrollableCourse(supabase, courseId);

    if (getEffectivePrice(course) > 0) {
      throw new Error("This course is paid — purchase it through checkout.");
    }

    await insertEnrollment(supabase, user.id, courseId);
    revalidateLearner();
    return { ok: true };
  } catch (error) {
    return toActionError(error);
  }
}

/**
 * Records the purchase and enrolls the learner in each course.
 *
 * NOTE: no payment gateway is connected yet — this trusts the client's
 * intent and records the purchase at the server-computed price. Swap the
 * body for a Stripe/PSP session before going live with real payments.
 */
export async function checkoutAction(
  courseIds: string[],
): Promise<ActionResult<{ purchased: number }>> {
  try {
    const { supabase, user } = await requireActionUser();
    const uniqueIds = [...new Set(courseIds)].slice(0, 20);
    if (uniqueIds.length === 0) throw new Error("Nothing to check out.");

    let purchased = 0;
    for (const courseId of uniqueIds) {
      const course = await getEnrollableCourse(supabase, courseId);
      const amount = getEffectivePrice(course);

      const { error: purchaseError } = await supabase.from("purchases").insert({
        user_id: user.id,
        course_id: courseId,
        kind: "course",
        amount,
      });
      if (purchaseError) throw new Error(purchaseError.message);

      await insertEnrollment(supabase, user.id, courseId);
      purchased += 1;
    }

    await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", user.id)
      .in("course_id", uniqueIds);

    revalidateLearner();
    return { ok: true, data: { purchased } };
  } catch (error) {
    return toActionError(error);
  }
}

// ---------------------------------------------------------------------------
// Course player: lesson completion & auto-graded quizzes
// ---------------------------------------------------------------------------

async function requireEnrollment(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  courseId: string,
) {
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", userId)
    .eq("course_id", courseId)
    .maybeSingle();
  if (!enrollment) throw new Error("You are not enrolled in this course.");
}

/** The lesson must belong to the course the learner claims it does. */
async function getCourseLesson(
  supabase: Awaited<ReturnType<typeof createClient>>,
  courseId: string,
  lessonId: string,
) {
  const { data: lesson } = await supabase
    .from("lessons")
    .select("id, type, quiz_questions, modules!inner(course_id)")
    .eq("id", lessonId)
    .eq("modules.course_id", courseId)
    .maybeSingle();
  if (!lesson) throw new Error("Lesson not found in this course.");
  return lesson;
}

/**
 * For sequential-progression courses, a lesson may only be completed when
 * every lesson before it (in module/lesson order) is already complete.
 * Mirrors the lock logic in the course player; open courses skip this.
 */
async function assertLessonUnlocked(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  courseId: string,
  lessonId: string,
) {
  const { data: course } = await supabase
    .from("courses")
    .select("sequential_progression")
    .eq("id", courseId)
    .maybeSingle();
  if (!course?.sequential_progression) return;

  const { data: moduleRows } = await supabase
    .from("modules")
    .select("id, position")
    .eq("course_id", courseId)
    .order("position", { ascending: true });
  const moduleIds = (moduleRows ?? []).map((row) => row.id);
  if (moduleIds.length === 0) return;

  const { data: lessonRows } = await supabase
    .from("lessons")
    .select("id, module_id, position")
    .in("module_id", moduleIds)
    .order("position", { ascending: true });

  const moduleOrder = new Map(moduleIds.map((id, index) => [id, index]));
  const orderedLessonIds = (lessonRows ?? [])
    .slice()
    .sort(
      (a, b) =>
        (moduleOrder.get(a.module_id) ?? 0) - (moduleOrder.get(b.module_id) ?? 0) ||
        a.position - b.position,
    )
    .map((row) => row.id);

  const targetIndex = orderedLessonIds.indexOf(lessonId);
  if (targetIndex <= 0) return;

  const { data: progressRows } = await supabase
    .from("lesson_progress")
    .select("lesson_id")
    .eq("user_id", userId)
    .eq("course_id", courseId);
  const completedIds = new Set(
    (progressRows ?? []).map((row) => row.lesson_id),
  );

  const allPreviousComplete = orderedLessonIds
    .slice(0, targetIndex)
    .every((id) => completedIds.has(id));
  if (!allPreviousComplete) {
    throw new Error(
      "This lesson is locked. Complete the previous lessons first.",
    );
  }
}

async function recordLessonComplete(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  courseId: string,
  lessonId: string,
  activityKind: string,
) {
  const { error } = await supabase.from("lesson_progress").insert({
    user_id: userId,
    course_id: courseId,
    lesson_id: lessonId,
  });
  if (error && error.code !== "23505") throw new Error(error.message);

  await supabase
    .from("activity_events")
    .insert({ user_id: userId, kind: activityKind });
}

async function getCourseProgress(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  courseId: string,
): Promise<number> {
  const { data } = await supabase
    .from("enrollments")
    .select("progress")
    .eq("user_id", userId)
    .eq("course_id", courseId)
    .maybeSingle();
  return Math.round(Number(data?.progress ?? 0));
}

export async function completeLessonAction(
  courseId: string,
  lessonId: string,
): Promise<ActionResult<{ progress: number }>> {
  try {
    const { supabase, user } = await requireActionUser();
    await requireEnrollment(supabase, user.id, courseId);
    await getCourseLesson(supabase, courseId, lessonId);
    await assertLessonUnlocked(supabase, user.id, courseId, lessonId);
    await recordLessonComplete(
      supabase,
      user.id,
      courseId,
      lessonId,
      "lesson_complete",
    );

    revalidateLearner();
    return {
      ok: true,
      data: { progress: await getCourseProgress(supabase, user.id, courseId) },
    };
  } catch (error) {
    return toActionError(error);
  }
}

/**
 * Grades a quiz lesson server-side (correct answers never reach the
 * client), records the attempt, and marks the lesson complete.
 */
export async function submitQuizAction(
  courseId: string,
  lessonId: string,
  answers: QuizAnswers,
): Promise<ActionResult<QuizGradingResult & { progress: number }>> {
  try {
    const { supabase, user } = await requireActionUser();
    await requireEnrollment(supabase, user.id, courseId);
    const lesson = await getCourseLesson(supabase, courseId, lessonId);
    await assertLessonUnlocked(supabase, user.id, courseId, lessonId);

    const questions = parseQuizQuestions(lesson.quiz_questions);
    if (lesson.type !== "quiz" || questions.length === 0) {
      throw new Error("This lesson has no quiz to grade.");
    }

    const result = gradeQuiz(questions, answers);

    const { error: attemptError } = await supabase.from("quiz_attempts").insert({
      user_id: user.id,
      lesson_id: lessonId,
      score: result.score,
    });
    if (attemptError) throw new Error(attemptError.message);

    await recordLessonComplete(
      supabase,
      user.id,
      courseId,
      lessonId,
      "quiz_attempt",
    );

    revalidateLearner();
    return {
      ok: true,
      data: {
        ...result,
        progress: await getCourseProgress(supabase, user.id, courseId),
      },
    };
  } catch (error) {
    return toActionError(error);
  }
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

export async function submitReviewAction(
  courseId: string,
  rating: number,
  comment: string,
): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireActionUser();

    const safeRating = Math.round(rating);
    if (safeRating < 1 || safeRating > 5) {
      throw new Error("Rating must be between 1 and 5 stars.");
    }
    await requireEnrollment(supabase, user.id, courseId);

    const { error } = await supabase.from("reviews").upsert(
      {
        user_id: user.id,
        course_id: courseId,
        rating: safeRating,
        comment: comment.trim().slice(0, 2000),
      },
      { onConflict: "user_id,course_id" },
    );
    if (error) throw new Error(error.message);

    revalidateLearner();
    return { ok: true };
  } catch (error) {
    return toActionError(error);
  }
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export async function markNotificationReadAction(
  notificationId: string,
): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireActionUser();
    const { error } = await supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", notificationId)
      .eq("user_id", user.id)
      .is("read_at", null);
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireActionUser();
    const { error } = await supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .is("read_at", null);
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (error) {
    return toActionError(error);
  }
}

// ---------------------------------------------------------------------------
// Profile & settings
// ---------------------------------------------------------------------------

export interface LearnerProfileInput {
  fullName?: string;
  bio?: string;
  location?: string;
  phone?: string;
  jobTitle?: string;
}

export async function updateLearnerProfileAction(
  input: LearnerProfileInput,
): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireActionUser();

    const patch: {
      full_name?: string;
      bio?: string;
      location?: string;
      phone?: string;
      job_title?: string;
    } = {};
    if (input.fullName !== undefined) {
      const name = input.fullName.trim();
      if (!name) throw new Error("Name cannot be empty.");
      patch.full_name = name.slice(0, 120);
    }
    if (input.bio !== undefined) patch.bio = input.bio.trim().slice(0, 1000);
    if (input.location !== undefined)
      patch.location = input.location.trim().slice(0, 120);
    if (input.phone !== undefined) patch.phone = input.phone.trim().slice(0, 40);
    if (input.jobTitle !== undefined)
      patch.job_title = input.jobTitle.trim().slice(0, 120);

    if (Object.keys(patch).length === 0) return { ok: true };

    const { error } = await supabase
      .from("profiles")
      .update(patch)
      .eq("id", user.id);
    if (error) throw new Error(error.message);

    revalidateLearner();
    return { ok: true };
  } catch (error) {
    return toActionError(error);
  }
}

/** Shallow-merges the given keys into the learner's preference store. */
export async function updateLearnerPreferencesAction(
  patch: Record<string, boolean | string>,
): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireActionUser();

    const { data: profile, error: readError } = await supabase
      .from("profiles")
      .select("preferences")
      .eq("id", user.id)
      .maybeSingle();
    if (readError) throw new Error(readError.message);

    const current =
      profile?.preferences &&
      typeof profile.preferences === "object" &&
      !Array.isArray(profile.preferences)
        ? (profile.preferences as Record<string, boolean | string>)
        : {};

    const { error } = await supabase
      .from("profiles")
      .update({ preferences: { ...current, ...patch } })
      .eq("id", user.id);
    if (error) throw new Error(error.message);

    return { ok: true };
  } catch (error) {
    return toActionError(error);
  }
}
