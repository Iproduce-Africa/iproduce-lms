import type { QuizQuestion } from "@/lib/admin/quiz-lesson";

/**
 * Quiz questions as exposed to the learner client: prompts and options
 * only. Correct answers stay on the server so grading can't be gamed
 * from the browser.
 */
export interface PlayerQuizQuestion {
  id: string;
  type: QuizQuestion["type"];
  prompt: string;
  options: Array<{ id: string; text: string }>;
}

/**
 * Learner answers keyed by question id. Selected option ids for choice
 * questions, "true"/"false" for true-false, free text for short answer.
 */
export type QuizAnswers = Record<string, string[]>;

export interface QuizGradingResult {
  /** 0–100, rounded to 1 decimal. */
  score: number;
  correctCount: number;
  total: number;
  passed: boolean;
  /** Per-question correctness keyed by question id. */
  results: Record<string, boolean>;
}

export const QUIZ_PASS_THRESHOLD = 70;

export function sanitizeQuizQuestions(
  questions: QuizQuestion[],
): PlayerQuizQuestion[] {
  return questions.map((question) => ({
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    options: question.options.map((option) => ({
      id: option.id,
      text: option.text,
    })),
  }));
}

function isQuestionCorrect(question: QuizQuestion, answer: string[]): boolean {
  switch (question.type) {
    case "single-choice": {
      const correct = question.options.find((option) => option.isCorrect);
      return answer.length === 1 && answer[0] === correct?.id;
    }
    case "multiple-choice": {
      const correctIds = question.options
        .filter((option) => option.isCorrect)
        .map((option) => option.id);
      return (
        answer.length === correctIds.length &&
        correctIds.every((id) => answer.includes(id))
      );
    }
    case "true-false":
      return answer[0] === question.correctAnswer;
    case "short-answer":
      return (
        (answer[0] ?? "").trim().toLowerCase() ===
        question.correctAnswer.trim().toLowerCase()
      );
  }
}

export function gradeQuiz(
  questions: QuizQuestion[],
  answers: QuizAnswers,
): QuizGradingResult {
  const results: Record<string, boolean> = {};
  let correctCount = 0;

  for (const question of questions) {
    const correct = isQuestionCorrect(question, answers[question.id] ?? []);
    results[question.id] = correct;
    if (correct) correctCount += 1;
  }

  const total = questions.length;
  const score =
    total === 0 ? 0 : Math.round((correctCount / total) * 1000) / 10;

  return {
    score,
    correctCount,
    total,
    passed: score >= QUIZ_PASS_THRESHOLD,
    results,
  };
}

/** Parses the jsonb `lessons.quiz_questions` column defensively. */
export function parseQuizQuestions(raw: unknown): QuizQuestion[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is QuizQuestion =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as QuizQuestion).id === "string" &&
      typeof (item as QuizQuestion).prompt === "string",
  );
}
