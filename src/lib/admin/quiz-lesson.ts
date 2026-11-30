export type QuizQuestionType =
  | "single-choice"
  | "multiple-choice"
  | "true-false"
  | "short-answer";

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  prompt: string;
  options: QuizOption[];
  correctAnswer: string;
  expanded: boolean;
}

export const quizQuestionTypeOptions: Array<{
  value: QuizQuestionType;
  label: string;
}> = [
  { value: "single-choice", label: "Single choice" },
  { value: "multiple-choice", label: "Multiple choice" },
  { value: "true-false", label: "True / False" },
  { value: "short-answer", label: "Short answer" },
];

export const quizQuestionTypeLabels: Record<QuizQuestionType, string> = {
  "single-choice": "Single choice",
  "multiple-choice": "Multiple choice",
  "true-false": "True / False",
  "short-answer": "Short answer",
};

export function createQuizQuestionId() {
  return `quiz-question-${crypto.randomUUID()}`;
}

export function createQuizOptionId() {
  return `quiz-option-${crypto.randomUUID()}`;
}

export function formatQuizMeta(questionCount: number) {
  if (questionCount === 1) return "1 question";
  return `${questionCount} questions`;
}

export function createDefaultQuizOptions(count = 4): QuizOption[] {
  return Array.from({ length: count }, (_, index) => ({
    id: createQuizOptionId(),
    text: "",
    isCorrect: index === 0,
  }));
}

export function createDefaultQuizQuestion(
  type: QuizQuestionType = "single-choice",
): QuizQuestion {
  return {
    id: createQuizQuestionId(),
    type,
    prompt: "",
    options:
      type === "single-choice" || type === "multiple-choice"
        ? createDefaultQuizOptions()
        : [],
    correctAnswer: type === "true-false" ? "true" : "",
    expanded: true,
  };
}

export function changeQuizQuestionType(
  question: QuizQuestion,
  type: QuizQuestionType,
): QuizQuestion {
  const nextQuestion = createDefaultQuizQuestion(type);
  return {
    ...nextQuestion,
    id: question.id,
    prompt: question.prompt,
    expanded: question.expanded,
  };
}

export function getQuizCorrectAnswerSummary(question: QuizQuestion): string {
  if (question.type === "true-false") {
    return question.correctAnswer === "true" ? "True" : "False";
  }

  if (question.type === "short-answer") {
    return question.correctAnswer.trim() || "Not set";
  }

  const correctOptions = question.options.filter((option) => option.isCorrect);
  if (correctOptions.length === 0) return "Not set";

  return correctOptions
    .map((option) => option.text.trim() || "Untitled option")
    .join(", ");
}
