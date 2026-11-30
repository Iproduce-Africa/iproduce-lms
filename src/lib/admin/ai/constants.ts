/** Preferred model, then capacity fallbacks for high-demand 503s. */
export const GEMINI_MODELS = [
  "gemini-3.5-flash",
  "gemini-3-flash-preview",
  "gemini-3.1-flash-lite",
] as const;

export const GEMINI_MODEL = GEMINI_MODELS[0];

/** Max syllabus PDF size accepted by the generate-curriculum route. */
export const MAX_SYLLABUS_PDF_BYTES = 15 * 1024 * 1024;

export const DEFAULT_QUIZ_QUESTION_COUNT = 5;
export const MAX_QUIZ_QUESTION_COUNT = 20;
export const MIN_QUIZ_QUESTION_COUNT = 1;

/**
 * Character budget for the module material sent with a quiz request, split
 * evenly across the module's lessons so a long first lesson cannot crowd the
 * later ones out of the prompt.
 */
export const MAX_QUIZ_CONTEXT_CHARS = 16000;
export const MIN_QUIZ_LESSON_CONTEXT_CHARS = 600;
export const MAX_QUIZ_SOURCE_LESSONS = 30;

/**
 * Lesson files (PDFs, slides, images) sent to Gemini alongside the written
 * material. Capped so a module full of large uploads cannot blow the request
 * budget — remaining files are still named in the prompt.
 */
export const MAX_QUIZ_ATTACHMENTS = 4;
export const MAX_QUIZ_ATTACHMENT_BYTES = 8 * 1024 * 1024;
export const MAX_QUIZ_ATTACHMENT_TOTAL_BYTES = 20 * 1024 * 1024;
export const QUIZ_ATTACHMENT_TIMEOUT_MS = 12000;

export const GEMINI_MAX_ATTEMPTS_PER_MODEL = 2;
export const GEMINI_RETRY_BASE_MS = 1200;
