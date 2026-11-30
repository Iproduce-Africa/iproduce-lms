import type { QuizQuestion } from "@/lib/admin/quiz-lesson";
import {
  createDefaultQuizQuestion,
  formatQuizMeta,
} from "@/lib/admin/quiz-lesson";

export type CurriculumLessonType =
  | "video"
  | "pdf"
  | "quiz"
  | "text"
  | "image";
export type PdfLessonSource = "url" | "upload";
export type ImageLessonSource = "url" | "upload";

export interface CurriculumLesson {
  id: string;
  title: string;
  type: CurriculumLessonType;
  /** Type-specific subtitle (file size, question count, etc.). */
  meta: string;
  /** Estimated length as MM:SS — used for Curriculum Overview totals. */
  duration: string;
  description: string;
  expanded: boolean;
  videoUrl: string;
  assetUrl: string;
  pdfSource: PdfLessonSource;
  pdfFileName: string;
  imageSource: ImageLessonSource;
  imageFileName: string;
  quizQuestions: QuizQuestion[];
}

export interface CurriculumModule {
  id: string;
  title: string;
  lessons: CurriculumLesson[];
  expanded: boolean;
}

export interface CourseBuilderCurriculum {
  modules: CurriculumModule[];
}

export const initialCourseBuilderCurriculum: CourseBuilderCurriculum = {
  modules: [
    {
      id: "module-1",
      title: "Foundations of Digital Growth",
      expanded: true,
      lessons: [
        {
          id: "lesson-1",
          title: "Introduction to the Ecosystem",
          type: "video",
          meta: "12:45",
          duration: "12:45",
          description: "",
          expanded: true,
          videoUrl: "",
          assetUrl: "",
          pdfSource: "url",
          pdfFileName: "",
          imageSource: "url",
          imageFileName: "",
          quizQuestions: [],
        },
        {
          id: "lesson-2",
          title: "Market Analysis Worksheet",
          type: "pdf",
          meta: "2.4MB",
          duration: "10:00",
          description: "",
          expanded: false,
          videoUrl: "",
          assetUrl: "",
          pdfSource: "url",
          pdfFileName: "",
          imageSource: "url",
          imageFileName: "",
          quizQuestions: [],
        },
      ],
    },
    {
      id: "module-2",
      title: "Advanced Strategy Frameworks",
      expanded: false,
      lessons: [
        {
          id: "lesson-3",
          title: "Strategic Planning Overview",
          type: "video",
          meta: "18:20",
          duration: "18:20",
          description: "",
          expanded: false,
          videoUrl: "",
          assetUrl: "",
          pdfSource: "url",
          pdfFileName: "",
          imageSource: "url",
          imageFileName: "",
          quizQuestions: [],
        },
        {
          id: "lesson-4",
          title: "Framework Comparison Quiz",
          type: "quiz",
          meta: "2 questions",
          duration: "8:00",
          description: "",
          expanded: false,
          videoUrl: "",
          assetUrl: "",
          pdfSource: "url",
          pdfFileName: "",
          imageSource: "url",
          imageFileName: "",
          quizQuestions: [
            {
              id: "quiz-question-1",
              type: "single-choice",
              prompt: "Which framework focuses on long-term competitive advantage?",
              options: [
                {
                  id: "quiz-option-1",
                  text: "SWOT analysis",
                  isCorrect: false,
                },
                {
                  id: "quiz-option-2",
                  text: "Porter's Five Forces",
                  isCorrect: true,
                },
                {
                  id: "quiz-option-3",
                  text: "BCG matrix",
                  isCorrect: false,
                },
                {
                  id: "quiz-option-4",
                  text: "PESTLE analysis",
                  isCorrect: false,
                },
              ],
              correctAnswer: "",
              expanded: false,
            },
            {
              id: "quiz-question-2",
              type: "true-false",
              prompt: "A value chain analysis only applies to manufacturing businesses.",
              options: [],
              correctAnswer: "false",
              expanded: false,
            },
          ],
        },
        {
          id: "lesson-5",
          title: "Case Study Reader",
          type: "text",
          meta: "15 min read",
          duration: "15:00",
          description: "",
          expanded: false,
          videoUrl: "",
          assetUrl: "",
          pdfSource: "url",
          pdfFileName: "",
          imageSource: "url",
          imageFileName: "",
          quizQuestions: [],
        },
        {
          id: "lesson-6",
          title: "Implementation Checklist",
          type: "pdf",
          meta: "1.1MB",
          duration: "5:00",
          description: "",
          expanded: false,
          videoUrl: "",
          assetUrl: "",
          pdfSource: "url",
          pdfFileName: "",
          imageSource: "url",
          imageFileName: "",
          quizQuestions: [],
        },
      ],
    },
  ],
};

export function formatModuleNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

/** Parses MM:SS (or M:SS) into whole minutes, rounding seconds up at :30+. */
export function parseDurationToMinutes(duration: string): number {
  const parts = duration.trim().split(":").map(Number);
  if (parts.length !== 2 || parts.some(Number.isNaN)) return 0;
  const [minutes, seconds] = parts;
  if (minutes < 0 || seconds < 0) return 0;
  return minutes + (seconds >= 30 ? 1 : 0);
}

function formatMinutes(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

function lessonDurationMinutes(lesson: CurriculumLesson) {
  const fromDuration = parseDurationToMinutes(lesson.duration);
  if (fromDuration > 0) return fromDuration;
  // Legacy video lessons stored length in meta before `duration` existed.
  if (lesson.type === "video") {
    return parseDurationToMinutes(lesson.meta);
  }
  return 0;
}

export function getModuleDurationLabel(lessons: CurriculumLesson[]) {
  const totalMinutes = lessons.reduce(
    (sum, lesson) => sum + lessonDurationMinutes(lesson),
    0,
  );
  return formatMinutes(totalMinutes);
}

export function getCurriculumStats(curriculum: CourseBuilderCurriculum) {
  const lessons = curriculum.modules.flatMap((module) => module.lessons);
  const totalMinutes = lessons.reduce(
    (sum, lesson) => sum + lessonDurationMinutes(lesson),
    0,
  );

  const videoCount = lessons.filter((lesson) => lesson.type === "video").length;
  const videoPercent =
    lessons.length === 0 ? 0 : Math.round((videoCount / lessons.length) * 100);
  const otherPercent = lessons.length === 0 ? 0 : 100 - videoPercent;

  return {
    totalModules: curriculum.modules.length,
    totalLessons: lessons.length,
    totalDurationLabel: formatMinutes(totalMinutes),
    structureLabel:
      lessons.length === 0
        ? "No lessons yet"
        : `Balanced (${videoPercent}% Video, ${otherPercent}% Other)`,
    videoPercent,
  };
}

/** Subtitle shown next to the lesson type in the curriculum list. */
export function getLessonListMeta(lesson: CurriculumLesson) {
  const duration = lesson.duration || "0:00";
  switch (lesson.type) {
    case "video":
      return duration;
    case "pdf":
      return `${lesson.meta || "0KB"} • ${duration}`;
    case "image":
      return `${lesson.meta || "Image"} • ${duration}`;
    case "quiz":
      return `${lesson.meta || "Quiz"} • ${duration}`;
    case "text":
      return duration;
    default:
      return duration;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

/** Normalizes a duration string to M:SS / MM:SS. */
export function normalizeLessonDuration(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "0:00";

  const parts = trimmed.split(":").map((part) => part.trim());
  if (parts.length === 1) {
    const minutes = Number(parts[0]);
    if (Number.isNaN(minutes) || minutes < 0) return "0:00";
    return `${minutes}:00`;
  }

  if (parts.length === 2) {
    const minutes = Number(parts[0]);
    const seconds = Number(parts[1]);
    if (Number.isNaN(minutes) || Number.isNaN(seconds) || minutes < 0 || seconds < 0) {
      return trimmed;
    }
    const normalizedSeconds = Math.min(59, seconds);
    return `${minutes}:${String(normalizedSeconds).padStart(2, "0")}`;
  }

  if (parts.length === 3) {
    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);
    const seconds = Number(parts[2]);
    if ([hours, minutes, seconds].some((value) => Number.isNaN(value) || value < 0)) {
      return trimmed;
    }
    const totalMinutes = hours * 60 + minutes;
    const normalizedSeconds = Math.min(59, seconds);
    return `${totalMinutes}:${String(normalizedSeconds).padStart(2, "0")}`;
  }

  return trimmed;
}

/** @deprecated Prefer normalizeLessonDuration */
export const normalizeVideoDuration = normalizeLessonDuration;

export function createModuleId() {
  return `module-${crypto.randomUUID()}`;
}

export function createLessonId() {
  return `lesson-${crypto.randomUUID()}`;
}

export const lessonTypeLabels: Record<CurriculumLessonType, string> = {
  video: "Video",
  pdf: "PDF",
  quiz: "Quiz",
  text: "Text",
  image: "Image",
};

export const lessonTypeOptions: Array<{
  type: CurriculumLessonType;
  label: string;
  description: string;
}> = [
  {
    type: "video",
    label: "Video",
    description: "Link or embed a video lesson",
  },
  {
    type: "quiz",
    label: "Quiz",
    description: "Add questions to assess learners",
  },
  {
    type: "pdf",
    label: "PDF",
    description: "Share a downloadable document",
  },
  {
    type: "image",
    label: "Image",
    description: "Show a diagram, slide, or illustration",
  },
  {
    type: "text",
    label: "Text",
    description: "Write a reading or text lesson",
  },
];

export const defaultLessonMeta: Record<CurriculumLessonType, string> = {
  video: "0:00",
  pdf: "0KB",
  quiz: "5 questions",
  text: "Reading",
  image: "Image",
};

export const defaultLessonDuration: Record<CurriculumLessonType, string> = {
  video: "0:00",
  pdf: "5:00",
  quiz: "5:00",
  text: "5:00",
  image: "2:00",
};

export function createDefaultLesson(
  type: CurriculumLessonType,
  lessonNumber: number,
): CurriculumLesson {
  const quizQuestions =
    type === "quiz" ? [createDefaultQuizQuestion("single-choice")] : [];

  return {
    id: createLessonId(),
    title: `New ${lessonTypeLabels[type]} lesson ${lessonNumber}`,
    type,
    meta:
      type === "quiz"
        ? formatQuizMeta(quizQuestions.length)
        : defaultLessonMeta[type],
    duration: defaultLessonDuration[type],
    description: "",
    expanded: true,
    videoUrl: "",
    assetUrl: "",
    pdfSource: "url",
    pdfFileName: "",
    imageSource: "url",
    imageFileName: "",
    quizQuestions,
  };
}

/** Fills missing duration / image fields on older drafts and saved shapes. */
export function normalizeCurriculumLesson(
  lesson: Partial<CurriculumLesson> &
    Pick<CurriculumLesson, "id" | "title" | "type">,
): CurriculumLesson {
  const type = (lesson.type in lessonTypeLabels
    ? lesson.type
    : "text") as CurriculumLessonType;
  const duration =
    lesson.duration ||
    (type === "video" && lesson.meta && /^\d+:\d{1,2}$/.test(lesson.meta)
      ? lesson.meta
      : defaultLessonDuration[type]);

  return {
    id: lesson.id,
    title: lesson.title,
    type,
    meta: lesson.meta ?? defaultLessonMeta[type],
    duration,
    description: lesson.description ?? "",
    expanded: lesson.expanded ?? false,
    videoUrl: lesson.videoUrl ?? "",
    assetUrl: lesson.assetUrl ?? "",
    pdfSource: lesson.pdfSource ?? "url",
    pdfFileName: lesson.pdfFileName ?? "",
    imageSource: lesson.imageSource ?? "url",
    imageFileName: lesson.imageFileName ?? "",
    quizQuestions: lesson.quizQuestions ?? [],
  };
}

export function normalizeCurriculum(
  curriculum: CourseBuilderCurriculum,
): CourseBuilderCurriculum {
  return {
    modules: curriculum.modules.map((module) => ({
      ...module,
      lessons: module.lessons.map((lesson) =>
        normalizeCurriculumLesson(lesson),
      ),
    })),
  };
}
