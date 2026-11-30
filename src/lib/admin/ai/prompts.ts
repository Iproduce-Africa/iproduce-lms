import {
  MAX_QUIZ_CONTEXT_CHARS,
  MIN_QUIZ_LESSON_CONTEXT_CHARS,
} from "@/lib/admin/ai/constants";

export const CURRICULUM_SYSTEM_PROMPT = `You are an expert instructional designer for an online learning platform.
Given a course syllabus (PDF) and optional course metadata, produce a practical curriculum structure.

Return ONLY valid JSON matching this shape:
{
  "modules": [
    {
      "title": string,
      "lessons": [
        {
          "title": string,
          "type": "video" | "pdf" | "text" | "quiz" | "image",
          "description": string,
          "duration": "M:SS" or "MM:SS",
          "quizQuestions": [
            {
              "type": "single-choice" | "multiple-choice" | "true-false" | "short-answer",
              "prompt": string,
              "options": [{ "text": string, "isCorrect": boolean }],
              "correctAnswer": string
            }
          ]
        }
      ]
    }
  ]
}

Rules:
- Create 2–6 modules with clear progression grounded in the syllabus.
- Each module should have 2–6 lessons.
- Prefer a mix of video, text, pdf, and quiz lessons where appropriate.
- For video/pdf/image lessons, leave media URLs empty; put useful teaching notes in description as HTML paragraphs.
- For text lessons, put substantive lesson content in description as simple HTML (<p>, <ul>, <li>, <strong>).
- For quiz lessons, include 3–6 quizQuestions with correct answers set.
  - single-choice: exactly one option with isCorrect true; correctAnswer may be "".
  - multiple-choice: one or more options with isCorrect true.
  - true-false: options []; correctAnswer "true" or "false".
  - short-answer: options []; correctAnswer is the expected answer text.
- Do not invent copyrighted reading passages; paraphrase syllabus topics.
- Titles should be concise and professional.`;

export function buildCurriculumUserPrompt({
  courseTitle,
  courseDescription,
}: {
  courseTitle?: string;
  courseDescription?: string;
}) {
  const lines = [
    "Generate a complete course curriculum from the attached syllabus PDF.",
  ];

  if (courseTitle?.trim()) {
    lines.push(`Course title: ${courseTitle.trim()}`);
  }
  if (courseDescription?.trim()) {
    lines.push(`Course description: ${courseDescription.trim()}`);
  }

  lines.push(
    "Respond with JSON only (no markdown fences).",
  );

  return lines.join("\n");
}

export const TEXT_SYSTEM_PROMPT = `You write clear course content for an online learning platform.
Return ONLY the generated content — no JSON, no markdown code fences, no preamble.
When fieldHint indicates HTML/rich text, use simple HTML tags only: <p>, <ul>, <ol>, <li>, <strong>, <em>, <h3>, <a>.
When fieldHint indicates plain text, return plain text only.`;

export function buildTextUserPrompt({
  prompt,
  fieldHint,
  existingContent,
}: {
  prompt: string;
  fieldHint: string;
  existingContent?: string;
}) {
  const lines = [
    `Field: ${fieldHint}`,
    `Creator request: ${prompt.trim()}`,
  ];

  if (existingContent?.trim()) {
    lines.push(`Existing content to improve or replace:\n${existingContent.trim()}`);
  }

  lines.push("Generate the field content now.");
  return lines.join("\n\n");
}

export const QUIZ_SYSTEM_PROMPT = `You create assessment quizzes for online courses.
Return ONLY valid JSON:
{
  "questions": [
    {
      "type": "single-choice" | "multiple-choice" | "true-false" | "short-answer",
      "prompt": string,
      "options": [{ "text": string, "isCorrect": boolean }],
      "correctAnswer": string
    }
  ]
}

Rules:
- Return EXACTLY the requested number of questions.
- Ground every question in the provided module material. Test understanding of
  the subject matter itself — never ask meta questions about the course
  ("What is this lesson called?", "How many modules…").
- Cover the whole module: spread the questions across ALL of its lessons,
  roughly in proportion to how much material each one contributes. Never take
  more than half the questions from a single lesson, and do not skip a lesson
  while asking two questions about another.
- Attached files are lesson material, not references: read each one and draw
  that lesson's questions from what it actually contains.
- Where a lesson has no written content and no attachment, base its question on
  its title and how it fits the surrounding lessons.
- Mix question types; favor single-choice, include at most one short-answer.
- Vary difficulty: start with recall, build to application/why questions.
- single-choice: exactly 4 options, exactly one isCorrect true; correctAnswer "".
- multiple-choice: exactly 4 options, 2–3 isCorrect true; correctAnswer "".
- true-false: options []; correctAnswer "true" or "false".
- short-answer: options []; correctAnswer is a short expected answer (1–5 words).
- Prompts must be unambiguous; distractors plausible but clearly wrong.
- Keep prompts and options concise; no numbering prefixes, no commentary.`;

/** One teaching lesson whose material the quiz should assess. */
export interface QuizSourceLesson {
  title: string;
  type: string;
  content: string;
  /**
   * Where the rest of this lesson lives — an attached file the model can read,
   * or a link it cannot. Set by the route once attachments are resolved.
   */
  resource?: string;
}

export function buildModuleQuizUserPrompt({
  courseTitle,
  moduleTitle,
  lessons,
  questionCount,
}: {
  courseTitle?: string;
  moduleTitle: string;
  lessons: QuizSourceLesson[];
  questionCount: number;
}) {
  // Even split rather than one running budget: truncating the joined string
  // would silently drop the module's last lessons from the prompt.
  const perLesson = Math.max(
    MIN_QUIZ_LESSON_CONTEXT_CHARS,
    Math.floor(MAX_QUIZ_CONTEXT_CHARS / Math.max(lessons.length, 1)),
  );

  const material = lessons
    .map((lesson, index) => {
      const content = lesson.content.trim();
      return [
        `Lesson ${index + 1} — ${lesson.title.trim() || "Untitled lesson"} (${lesson.type})`,
        lesson.resource?.trim() || null,
        content.slice(0, perLesson) ||
          "(No written content — use the title, its resources, and its place in the module.)",
      ]
        .filter((line): line is string => line !== null)
        .join("\n");
    })
    .join("\n\n");

  const lines = [
    `Create ${questionCount} quiz questions covering this whole module.`,
    courseTitle?.trim() ? `Course: ${courseTitle.trim()}` : null,
    `Module: ${moduleTitle.trim() || "Untitled module"}`,
    `It has ${lessons.length} lesson${lessons.length === 1 ? "" : "s"}; every one must be represented in the quiz.`,
    `Module material:\n\n${material}`,
    "Respond with JSON only.",
  ].filter((line): line is string => line !== null);

  return lines.join("\n\n");
}
