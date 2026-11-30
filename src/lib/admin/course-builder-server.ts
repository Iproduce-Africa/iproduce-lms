import { format } from "date-fns";
import type { CourseBuilderBasicInfo } from "@/lib/admin/course-builder";
import type {
  CourseBuilderCurriculum,
  CurriculumLesson,
  ImageLessonSource,
  PdfLessonSource,
} from "@/lib/admin/course-curriculum";
import { defaultLessonDuration } from "@/lib/admin/course-curriculum";
import type { CourseBuilderInitialState } from "@/lib/admin/course-builder-draft";
import type { CourseBuilderPublishSettings } from "@/lib/admin/course-publish";
import type {
  QuizOption,
  QuizQuestion,
  QuizQuestionType,
} from "@/lib/admin/quiz-lesson";
import { parseSocialLinks } from "@/lib/social-links";
import type { CourseStatus, Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

const quizQuestionTypes: QuizQuestionType[] = [
  "single-choice",
  "multiple-choice",
  "true-false",
  "short-answer",
];

function parseQuizQuestions(json: Json): QuizQuestion[] {
  if (!Array.isArray(json)) return [];

  return json.flatMap((entry): QuizQuestion[] => {
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
      return [];
    }

    const record = entry as Record<string, Json | undefined>;
    const type = quizQuestionTypes.includes(record.type as QuizQuestionType)
      ? (record.type as QuizQuestionType)
      : "single-choice";

    const options: QuizOption[] = Array.isArray(record.options)
      ? record.options.flatMap((option): QuizOption[] => {
          if (
            typeof option !== "object" ||
            option === null ||
            Array.isArray(option)
          ) {
            return [];
          }
          const optionRecord = option as Record<string, Json | undefined>;
          return [
            {
              id: String(optionRecord.id ?? crypto.randomUUID()),
              text: String(optionRecord.text ?? ""),
              isCorrect: optionRecord.isCorrect === true,
            },
          ];
        })
      : [];

    return [
      {
        id: String(record.id ?? crypto.randomUUID()),
        type,
        prompt: String(record.prompt ?? ""),
        options,
        correctAnswer: String(record.correctAnswer ?? ""),
        expanded: false,
      },
    ];
  });
}

function splitTimestamp(iso: string | null): { date: string; time: string } {
  if (!iso) return { date: "", time: "" };
  const parsed = new Date(iso);
  return {
    date: format(parsed, "yyyy-MM-dd"),
    time: format(parsed, "HH:mm"),
  };
}

function detectAssetSource(assetUrl: string): {
  source: PdfLessonSource | ImageLessonSource;
  fileName: string;
} {
  if (assetUrl.includes("/course-assets/")) {
    const fileName = decodeURIComponent(assetUrl.split("/").pop() ?? "");
    return { source: "upload", fileName };
  }
  return { source: "url", fileName: "" };
}

function resolveLessonDuration(
  type: CurriculumLesson["type"],
  duration: string | null | undefined,
  meta: string,
) {
  if (duration && duration !== "0:00") return duration;
  if (type === "video" && /^\d+:\d{1,2}$/.test(meta)) return meta;
  return defaultLessonDuration[type] ?? "0:00";
}

/**
 * Loads a stored course (with modules and lessons) back into the course
 * builder's state shape for editing. Returns null when the course does
 * not exist or the id is malformed.
 */
export async function getCourseBuilderInitialState(
  courseId: string,
): Promise<
  | (CourseBuilderInitialState & {
      title: string;
      status: CourseStatus;
      adminDisabled: boolean;
      adminDisabledReason: string;
    })
  | null
> {
  const supabase = await createClient();

  const { data: course, error } = await supabase
    .from("courses")
    .select("*")
    .eq("id", courseId)
    .maybeSingle();

  if (error || !course) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user && course.created_by !== user.id) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.role === "creator") return null;
  }

  const [categoryRes, modulesRes] = await Promise.all([
    course.category_id
      ? supabase
          .from("categories")
          .select("slug")
          .eq("id", course.category_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("modules")
      .select("*")
      .eq("course_id", courseId)
      .order("position", { ascending: true }),
  ]);

  const moduleIds = (modulesRes.data ?? []).map((module) => module.id);
  const lessonsRes = moduleIds.length
    ? await supabase
        .from("lessons")
        .select("*")
        .in("module_id", moduleIds)
        .order("position", { ascending: true })
    : { data: [] };

  const lessonsByModule = new Map<string, CurriculumLesson[]>();
  for (const lesson of lessonsRes.data ?? []) {
    const assetUrl = lesson.asset_url;
    const pdfDetected =
      lesson.type === "pdf"
        ? detectAssetSource(assetUrl)
        : { source: "url" as const, fileName: "" };
    const imageDetected =
      lesson.type === "image"
        ? detectAssetSource(assetUrl)
        : { source: "url" as const, fileName: "" };

    const mapped: CurriculumLesson = {
      id: lesson.id,
      title: lesson.title,
      type: lesson.type,
      meta: lesson.meta,
      duration: resolveLessonDuration(
        lesson.type,
        lesson.duration,
        lesson.meta,
      ),
      description: lesson.description,
      expanded: false,
      videoUrl: lesson.video_url,
      assetUrl,
      pdfSource: pdfDetected.source,
      pdfFileName: pdfDetected.fileName,
      imageSource: imageDetected.source,
      imageFileName: imageDetected.fileName,
      quizQuestions: parseQuizQuestions(lesson.quiz_questions),
    };

    const list = lessonsByModule.get(lesson.module_id) ?? [];
    list.push(mapped);
    lessonsByModule.set(lesson.module_id, list);
  }

  const discountStart = splitTimestamp(course.discount_starts_at);
  const discountEnd = splitTimestamp(course.discount_ends_at);

  const basicInfo: CourseBuilderBasicInfo = {
    title: course.title,
    description: course.description,
    categorySlug: (categoryRes.data?.slug ??
      "") as CourseBuilderBasicInfo["categorySlug"],
    pricing: course.pricing_type,
    thumbnailFile: null,
    thumbnailPreview: course.thumbnail_url,
    instructorName: course.instructor_name,
    instructorProfession: course.instructor_profession ?? "",
    instructorSocials: parseSocialLinks(course.instructor_socials),
    price: course.price !== null ? String(course.price) : "",
    discountEnabled: course.discount_price !== null,
    discountPrice:
      course.discount_price !== null ? String(course.discount_price) : "",
    discountStartDate: discountStart.date,
    discountStartTime: discountStart.time,
    discountEndDate: discountEnd.date,
    discountEndTime: discountEnd.time,
  };

  const curriculum: CourseBuilderCurriculum = {
    modules: (modulesRes.data ?? []).map((module, index) => ({
      id: module.id,
      title: module.title,
      expanded: index === 0,
      lessons: lessonsByModule.get(module.id) ?? [],
    })),
  };

  const publishSettings: CourseBuilderPublishSettings = {
    publicListing: course.public_listing,
    searchIndexing: course.search_indexing,
    showEnrolledStudentCount: course.show_enrolled_count,
    allowEnrollment: course.allow_enrollment,
    issueCertificate: course.issue_certificate,
    sequentialProgression: course.sequential_progression ?? false,
    publishDate: format(
      course.published_at ? new Date(course.published_at) : new Date(),
      "yyyy-MM-dd",
    ),
    maxStudents: String(course.max_students),
  };

  return {
    basicInfo,
    curriculum,
    publishSettings,
    title: course.title,
    status: course.status,
    adminDisabled: course.admin_disabled,
    adminDisabledReason: course.admin_disabled_reason ?? "",
  };
}
