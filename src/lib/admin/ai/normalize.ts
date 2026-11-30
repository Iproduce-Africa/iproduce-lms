import {
  createDefaultLesson,
  createLessonId,
  createModuleId,
  defaultLessonDuration,
  defaultLessonMeta,
  type CourseBuilderCurriculum,
  type CurriculumLesson,
  type CurriculumLessonType,
  type CurriculumModule,
} from "@/lib/admin/course-curriculum";
import {
  createQuizOptionId,
  createQuizQuestionId,
  formatQuizMeta,
  type QuizOption,
  type QuizQuestion,
  type QuizQuestionType,
} from "@/lib/admin/quiz-lesson";

const LESSON_TYPES = new Set<CurriculumLessonType>([
  "video",
  "pdf",
  "quiz",
  "text",
  "image",
]);

const QUIZ_TYPES = new Set<QuizQuestionType>([
  "single-choice",
  "multiple-choice",
  "true-false",
  "short-answer",
]);

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function asLessonType(value: unknown): CurriculumLessonType {
  if (typeof value === "string" && LESSON_TYPES.has(value as CurriculumLessonType)) {
    return value as CurriculumLessonType;
  }
  return "text";
}

function asQuizType(value: unknown): QuizQuestionType {
  if (typeof value === "string" && QUIZ_TYPES.has(value as QuizQuestionType)) {
    return value as QuizQuestionType;
  }
  return "single-choice";
}

function normalizeOptions(
  raw: unknown,
  type: QuizQuestionType,
): QuizOption[] {
  if (type !== "single-choice" && type !== "multiple-choice") {
    return [];
  }

  const list = Array.isArray(raw) ? raw : [];
  const options = list
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      const text = asString(record.text);
      if (!text) return null;
      return {
        id: createQuizOptionId(),
        text,
        isCorrect: Boolean(record.isCorrect),
      };
    })
    .filter((option): option is QuizOption => option !== null);

  if (options.length === 0) {
    return [
      { id: createQuizOptionId(), text: "Option A", isCorrect: true },
      { id: createQuizOptionId(), text: "Option B", isCorrect: false },
      { id: createQuizOptionId(), text: "Option C", isCorrect: false },
      { id: createQuizOptionId(), text: "Option D", isCorrect: false },
    ];
  }

  if (type === "single-choice") {
    const firstCorrect = options.findIndex((option) => option.isCorrect);
    return options.map((option, index) => ({
      ...option,
      isCorrect: firstCorrect >= 0 ? index === firstCorrect : index === 0,
    }));
  }

  if (!options.some((option) => option.isCorrect)) {
    return options.map((option, index) => ({
      ...option,
      isCorrect: index === 0,
    }));
  }

  return options;
}

export function normalizeAiQuizQuestions(raw: unknown): QuizQuestion[] {
  const list = Array.isArray(raw)
    ? raw
    : raw &&
        typeof raw === "object" &&
        Array.isArray((raw as { questions?: unknown }).questions)
      ? (raw as { questions: unknown[] }).questions
      : [];

  const questions: QuizQuestion[] = [];

  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const type = asQuizType(record.type);
    const prompt = asString(record.prompt);
    if (!prompt) continue;

    const options = normalizeOptions(record.options, type);
    let correctAnswer = asString(record.correctAnswer);

    if (type === "true-false") {
      const normalized = correctAnswer.toLowerCase();
      correctAnswer =
        normalized === "false" || normalized === "0" ? "false" : "true";
    }

    if (
      (type === "single-choice" || type === "multiple-choice") &&
      !correctAnswer
    ) {
      correctAnswer = "";
    }

    questions.push({
      id: createQuizQuestionId(),
      type,
      prompt,
      options,
      correctAnswer,
      expanded: false,
    });
  }

  return questions;
}

function normalizeAiLesson(
  raw: unknown,
  lessonNumber: number,
): CurriculumLesson | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const type = asLessonType(record.type);
  const title =
    asString(record.title) || `New ${type} lesson ${lessonNumber}`;
  const description = asString(record.description ?? record.content);
  const duration =
    asString(record.duration) || defaultLessonDuration[type];

  const quizQuestions =
    type === "quiz"
      ? normalizeAiQuizQuestions(record.quizQuestions ?? record.questions)
      : [];

  const base = createDefaultLesson(type, lessonNumber);

  return {
    ...base,
    id: createLessonId(),
    title,
    type,
    description,
    duration,
    meta:
      type === "quiz"
        ? formatQuizMeta(quizQuestions.length || 1)
        : asString(record.meta) || defaultLessonMeta[type],
    quizQuestions:
      type === "quiz" && quizQuestions.length > 0
        ? quizQuestions
        : base.quizQuestions,
    expanded: lessonNumber === 1,
    videoUrl: "",
    assetUrl: "",
  };
}

function normalizeAiModule(
  raw: unknown,
  moduleIndex: number,
): CurriculumModule | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const title =
    asString(record.title) || `Module ${moduleIndex + 1}`;
  const lessonsRaw = Array.isArray(record.lessons) ? record.lessons : [];

  const lessons = lessonsRaw
    .map((lesson, index) => normalizeAiLesson(lesson, index + 1))
    .filter((lesson): lesson is CurriculumLesson => lesson !== null);

  return {
    id: createModuleId(),
    title,
    lessons,
    expanded: moduleIndex === 0,
  };
}

export function normalizeAiCurriculum(raw: unknown): CourseBuilderCurriculum {
  const modulesRaw = Array.isArray(raw)
    ? raw
    : raw &&
        typeof raw === "object" &&
        Array.isArray((raw as { modules?: unknown }).modules)
      ? (raw as { modules: unknown[] }).modules
      : [];

  const modules = modulesRaw
    .map((module, index) => normalizeAiModule(module, index))
    .filter((module): module is CurriculumModule => module !== null);

  if (modules.length === 0) {
    throw new Error("Gemini did not return any modules.");
  }

  return { modules };
}

export function stripHtml(html: string) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}
