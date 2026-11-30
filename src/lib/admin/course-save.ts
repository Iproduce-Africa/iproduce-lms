import type { CourseBuilderBasicInfo } from "@/lib/admin/course-builder";
import type {
  CourseBuilderCurriculum,
  CurriculumLesson,
} from "@/lib/admin/course-curriculum";
import type { CourseBuilderPublishSettings } from "@/lib/admin/course-publish";
import { combineDateAndTime, parseDateValue } from "@/lib/datetime";
import { normalizeSocialLinks } from "@/lib/social-links";
import { createClient } from "@/lib/supabase/client";
import type { CourseStatus, Json } from "@/lib/supabase/database.types";
import { uploadImageToCloudinary } from "@/lib/uploads/cloudinary";
import { captureProductEvent } from "@/lib/analytics/posthog-client";

export type SaveCourseResult =
  | { ok: true; courseId: string }
  | { ok: false; error: string };

function parseMoney(value: string): number | null {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function parseMaxStudents(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function toIso(date: Date | undefined): string | null {
  return date ? date.toISOString() : null;
}

/** A preview that is a persisted URL (not a local blob/data preview). */
function persistedThumbnailUrl(preview: string | null): string | null {
  if (!preview) return null;
  return preview.startsWith("http") || preview.startsWith("/")
    ? preview
    : null;
}

type SupabaseBrowserClient = ReturnType<typeof createClient>;

/**
 * Syncs the course's modules and lessons with the builder's curriculum as a
 * diff: kept rows are updated in place, new rows inserted, removed rows
 * deleted. Preserving lesson ids is what keeps enrolled learners' progress
 * intact — `lesson_progress` and `quiz_attempts` cascade on lesson delete,
 * so a delete-and-recreate save would silently reset every learner.
 */
async function syncCurriculum(
  supabase: SupabaseBrowserClient,
  courseId: string,
  curriculum: CourseBuilderCurriculum,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data: existing, error: existingError } = await supabase
    .from("modules")
    .select("id")
    .eq("course_id", courseId);

  if (existingError) {
    return { ok: false, error: existingError.message };
  }

  // Only ids that belong to this course count as "existing" — anything else
  // (builder-generated `module-…`/`lesson-…` ids, stale draft ids) inserts
  // as a fresh row.
  const existingModuleIds = new Set((existing ?? []).map((row) => row.id));

  const existingLessonIds = new Set<string>();
  if (existingModuleIds.size > 0) {
    const { data: lessonRows, error: lessonsError } = await supabase
      .from("lessons")
      .select("id")
      .in("module_id", [...existingModuleIds]);

    if (lessonsError) {
      return { ok: false, error: lessonsError.message };
    }
    for (const row of lessonRows ?? []) existingLessonIds.add(row.id);
  }

  const keptModules: Array<{
    id: string;
    course_id: string;
    title: string;
    position: number;
  }> = [];
  const newModules: Array<{
    builderId: string;
    row: { course_id: string; title: string; position: number };
  }> = [];

  curriculum.modules.forEach((module, index) => {
    const row = { course_id: courseId, title: module.title, position: index };
    if (existingModuleIds.has(module.id)) {
      keptModules.push({ id: module.id, ...row });
    } else {
      newModules.push({ builderId: module.id, row });
    }
  });

  if (keptModules.length > 0) {
    const { error } = await supabase.from("modules").upsert(keptModules);
    if (error) return { ok: false, error: error.message };
  }

  const insertedModuleIds = new Map<string, string>();
  if (newModules.length > 0) {
    const { data: rows, error } = await supabase
      .from("modules")
      .insert(newModules.map((module) => module.row))
      .select("id");

    if (error || !rows || rows.length !== newModules.length) {
      return {
        ok: false,
        error: error?.message ?? "Could not save the curriculum modules.",
      };
    }
    newModules.forEach((module, index) => {
      insertedModuleIds.set(module.builderId, rows[index].id);
    });
  }

  const resolveModuleId = (builderModuleId: string) =>
    existingModuleIds.has(builderModuleId)
      ? builderModuleId
      : insertedModuleIds.get(builderModuleId);

  type LessonRow = {
    module_id: string;
    title: string;
    type: CurriculumLesson["type"];
    position: number;
    meta: string;
    duration: string;
    description: string;
    video_url: string;
    asset_url: string;
    quiz_questions: Json;
  };
  const keptLessons: Array<LessonRow & { id: string }> = [];
  const newLessons: LessonRow[] = [];

  for (const builderModule of curriculum.modules) {
    const moduleId = resolveModuleId(builderModule.id);
    if (!moduleId) {
      return { ok: false, error: "Could not save the curriculum modules." };
    }

    builderModule.lessons.forEach((lesson, lessonIndex) => {
      const row: LessonRow = {
        module_id: moduleId,
        title: lesson.title,
        type: lesson.type,
        position: lessonIndex,
        meta: lesson.meta,
        duration: lesson.duration || "0:00",
        description: lesson.description,
        video_url: lesson.videoUrl,
        asset_url: lesson.assetUrl,
        quiz_questions: lesson.quizQuestions.map(
          ({ id, type, prompt, options, correctAnswer }) => ({
            id,
            type,
            prompt,
            options,
            correctAnswer,
          }),
        ) as unknown as Json,
      };
      if (existingLessonIds.has(lesson.id)) {
        keptLessons.push({ id: lesson.id, ...row });
      } else {
        newLessons.push(row);
      }
    });
  }

  if (keptLessons.length > 0) {
    const { error } = await supabase.from("lessons").upsert(keptLessons);
    if (error) return { ok: false, error: error.message };
  }

  if (newLessons.length > 0) {
    const { error } = await supabase.from("lessons").insert(newLessons);
    if (error) return { ok: false, error: error.message };
  }

  // Deletions last: kept lessons that moved between modules already point at
  // their new module, so cascade only removes genuinely dropped content.
  const builderLessonIds = new Set(
    curriculum.modules.flatMap((module) =>
      module.lessons.map((lesson) => lesson.id),
    ),
  );
  const removedLessonIds = [...existingLessonIds].filter(
    (id) => !builderLessonIds.has(id),
  );
  if (removedLessonIds.length > 0) {
    const { error } = await supabase
      .from("lessons")
      .delete()
      .in("id", removedLessonIds);
    if (error) return { ok: false, error: error.message };
  }

  const builderModuleIds = new Set(curriculum.modules.map((module) => module.id));
  const removedModuleIds = [...existingModuleIds].filter(
    (id) => !builderModuleIds.has(id),
  );
  if (removedModuleIds.length > 0) {
    const { error } = await supabase
      .from("modules")
      .delete()
      .in("id", removedModuleIds);
    if (error) return { ok: false, error: error.message };
  }

  return { ok: true };
}

/**
 * Turns an RLS rejection into something a creator can act on.
 *
 * Course writes are gated on verification in the database, so an
 * unverified creator who reaches a save — through a stale tab, or a
 * verification withdrawn mid-session — otherwise gets Postgres' own
 * "violates row-level security policy" text.
 */
function describeSaveError(message: string): string {
  return /row-level security/i.test(message)
    ? "Your creator account is not verified, so course content cannot be saved. " +
        "Reload the page to check your verification status."
    : message;
}

/**
 * Persists the course builder state with its modules and lessons. Creates
 * a new course, or — when `courseId` is given — updates that course and
 * replaces its curriculum. Runs from the browser; staff and verified-creator
 * RLS applies.
 */
export async function saveCourseToSupabase(
  input: Parameters<typeof runSaveCourse>[0],
): Promise<SaveCourseResult> {
  const result = await runSaveCourse(input);
  return result.ok
    ? result
    : { ok: false, error: describeSaveError(result.error) };
}

async function runSaveCourse(input: {
  basicInfo: CourseBuilderBasicInfo;
  curriculum: CourseBuilderCurriculum;
  publishSettings: CourseBuilderPublishSettings;
  status: CourseStatus;
  courseId?: string;
}): Promise<SaveCourseResult> {
  const { basicInfo, curriculum, publishSettings, status, courseId } = input;
  const supabase = createClient();

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { ok: false, error: "You must be signed in to save a course." };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();
    const instructorName = profile?.full_name?.trim() || user.email || "";

    let categoryId: string | null = null;
    if (basicInfo.categorySlug) {
      const { data: category } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", basicInfo.categorySlug)
        .maybeSingle();
      categoryId = category?.id ?? null;
    }

    // Images live on Cloudinary; Supabase Storage is for document assets.
    // Without a new file, keep the already-persisted thumbnail (edit mode).
    let thumbnailUrl = persistedThumbnailUrl(basicInfo.thumbnailPreview);
    if (basicInfo.thumbnailFile) {
      const upload = await uploadImageToCloudinary(
        basicInfo.thumbnailFile,
        "course-thumbnails",
      );

      if (!upload.ok) {
        return {
          ok: false,
          error: `Thumbnail upload failed: ${upload.error}`,
        };
      }

      thumbnailUrl = upload.url;
    }

    const isPaid = basicInfo.pricing === "paid";

    const courseFields = {
      title: basicInfo.title.trim(),
      description: basicInfo.description,
      // Creator profile; the signed-in staff profile name is the fallback.
      instructor_name: basicInfo.instructorName.trim() || instructorName,
      instructor_profession: basicInfo.instructorProfession.trim(),
      instructor_socials: normalizeSocialLinks(
        basicInfo.instructorSocials,
      ) as Json,
      category_id: categoryId,
      status,
      thumbnail_url: thumbnailUrl,
      pricing_type: basicInfo.pricing,
      price: isPaid ? parseMoney(basicInfo.price) : null,
      discount_price:
        isPaid && basicInfo.discountEnabled
          ? parseMoney(basicInfo.discountPrice)
          : null,
      discount_starts_at: toIso(
        combineDateAndTime(
          basicInfo.discountStartDate,
          basicInfo.discountStartTime,
        ),
      ),
      discount_ends_at: toIso(
        combineDateAndTime(
          basicInfo.discountEndDate,
          basicInfo.discountEndTime,
        ),
      ),
      public_listing: publishSettings.publicListing,
      search_indexing: publishSettings.publicListing
        ? publishSettings.searchIndexing
        : false,
      show_enrolled_count: publishSettings.showEnrolledStudentCount,
      allow_enrollment: publishSettings.allowEnrollment,
      issue_certificate: publishSettings.issueCertificate,
      sequential_progression: publishSettings.sequentialProgression,
      max_students: parseMaxStudents(publishSettings.maxStudents),
      published_at:
        status === "published"
          ? (
              parseDateValue(publishSettings.publishDate) ?? new Date()
            ).toISOString()
          : null,
    };

    let savedCourseId: string;

    if (courseId) {
      // Editing keeps the original creator.
      const { error: updateError } = await supabase
        .from("courses")
        .update(courseFields)
        .eq("id", courseId);

      if (updateError) {
        return { ok: false, error: updateError.message };
      }
      savedCourseId = courseId;
    } else {
      const { data: course, error: courseError } = await supabase
        .from("courses")
        .insert({
          ...courseFields,
          created_by: user.id,
        })
        .select("id")
        .single();

      if (courseError || !course) {
        return {
          ok: false,
          error: courseError?.message ?? "Could not create the course.",
        };
      }
      savedCourseId = course.id;
    }

    const curriculumResult = await syncCurriculum(
      supabase,
      savedCourseId,
      curriculum,
    );
    if (!curriculumResult.ok) {
      return curriculumResult;
    }

    if (!courseId) {
      captureProductEvent("course_created", {
        course_id: savedCourseId,
        status,
        category: basicInfo.categorySlug || null,
      });
    }
    if (status === "published") {
      captureProductEvent("course_published", {
        course_id: savedCourseId,
        category: basicInfo.categorySlug || null,
      });
    }
    return { ok: true, courseId: savedCourseId };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Something went wrong while saving the course.",
    };
  }
}
