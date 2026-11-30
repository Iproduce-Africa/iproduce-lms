"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { submitQuizAction } from "@/app/learner/actions";
import {
  CertificatesIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  XIcon,
} from "@/components/icons/learner";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { Button } from "@/components/ui/Button";
import type { CoursePlayerQuiz } from "@/lib/learner/course-player-data";
import type { QuizAnswers, QuizGradingResult } from "@/lib/learner/quiz-grading";
import { cn } from "@/lib/cn";
import { captureProductEvent } from "@/lib/analytics/posthog-client";

interface QuizPlayerProps {
  courseId: string;
  lessonId: string;
  quiz: CoursePlayerQuiz;
  nextLessonHref: string | null;
}

export function QuizPlayer({
  courseId,
  lessonId,
  quiz,
  nextLessonHref,
}: QuizPlayerProps) {
  const router = useRouter();
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizGradingResult | null>(null);

  const setSingleAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: [value] }));
  };

  const toggleMultiAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => {
      const current = prev[questionId] ?? [];
      return {
        ...prev,
        [questionId]: current.includes(value)
          ? current.filter((id) => id !== value)
          : [...current, value],
      };
    });
  };

  const answeredCount = quiz.questions.filter(
    (question) => (answers[question.id] ?? []).some((value) => value.trim() !== ""),
  ).length;
  const allAnswered = answeredCount === quiz.questions.length;

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    const response = await submitQuizAction(courseId, lessonId, answers);
    setSubmitting(false);

    if (!response.ok) {
      setError(response.error);
      return;
    }
    captureProductEvent("lesson_completed", {
      course_id: courseId,
      lesson_id: lessonId,
      lesson_type: "quiz",
    });
    if ((response.data?.progress ?? 0) >= 100) {
      captureProductEvent("course_completed", { course_id: courseId });
    }
    setResult(response.data ?? null);
    // Sidebar progress and completion markers come from the server.
    router.refresh();
  };

  const handleRetake = () => {
    setAnswers({});
    setResult(null);
    setError(null);
  };

  if (result) {
    return (
      <LearnerCard className="flex flex-col gap-5 p-5 lg:p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div
            className={cn(
              "flex size-16 items-center justify-center rounded-full",
              result.passed ? "bg-secondary-container" : "bg-error-container",
            )}
          >
            <CertificatesIcon
              className={cn(
                "size-8",
                result.passed
                  ? "text-on-secondary-container"
                  : "text-on-error-container",
              )}
            />
          </div>
          <h2 className="text-2xl font-bold text-on-surface">
            {Math.round(result.score)}%
          </h2>
          <p className="text-sm text-on-surface-variant">
            You answered {result.correctCount} of {result.total} questions
            correctly.{" "}
            {result.passed
              ? "Great work — this lesson is complete!"
              : `You need ${quiz.passThreshold}% to pass. Review the material and try again.`}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {quiz.questions.map((question, index) => {
            const correct = result.results[question.id];
            return (
              <div
                key={question.id}
                className="flex items-start gap-2 rounded-lg border border-card-border px-3 py-2 text-sm"
              >
                {correct ? (
                  <CircleCheckIcon className="mt-0.5 size-4 shrink-0 text-secondary" />
                ) : (
                  <XIcon className="mt-0.5 size-4 shrink-0 text-error" />
                )}
                <span className="text-on-surface-variant">
                  <span className="font-medium text-on-surface">
                    Q{index + 1}.
                  </span>{" "}
                  {question.prompt}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" fullWidth onClick={handleRetake}>
            Retake Quiz
          </Button>
          {nextLessonHref && (
            <Button
              fullWidth
              className="gap-2"
              onClick={() => router.push(nextLessonHref)}
            >
              Continue to Next Lesson
              <ChevronRightIcon className="size-4" />
            </Button>
          )}
        </div>
      </LearnerCard>
    );
  }

  return (
    <LearnerCard className="flex flex-col gap-6 p-5 lg:p-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-on-surface">
          {quiz.questions.length}{" "}
          {quiz.questions.length === 1 ? "question" : "questions"} · pass with{" "}
          {quiz.passThreshold}%
        </p>
        {quiz.lastScore !== null && (
          <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface-variant">
            Best score: {Math.round(quiz.lastScore)}%
          </span>
        )}
      </div>

      {quiz.questions.map((question, index) => (
        <fieldset key={question.id} className="flex flex-col gap-3">
          <legend className="text-sm font-semibold text-on-surface">
            {index + 1}. {question.prompt}
          </legend>

          {question.type === "short-answer" ? (
            <input
              type="text"
              value={answers[question.id]?.[0] ?? ""}
              onChange={(event) =>
                setSingleAnswer(question.id, event.target.value)
              }
              placeholder="Type your answer..."
              className="h-11 w-full rounded-lg border border-card-border bg-surface-container-lowest px-3 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:outline-none"
            />
          ) : question.type === "true-false" ? (
            <div className="flex gap-2">
              {(["true", "false"] as const).map((value) => {
                const selected = answers[question.id]?.[0] === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setSingleAnswer(question.id, value)}
                    className={cn(
                      "flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium capitalize transition-colors",
                      selected
                        ? "border-primary bg-primary text-on-primary"
                        : "border-card-border bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
                    )}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {question.options.map((option) => {
                const selected = (answers[question.id] ?? []).includes(option.id);
                const isMulti = question.type === "multiple-choice";
                return (
                  <button
                    key={option.id}
                    type="button"
                    role={isMulti ? "checkbox" : "radio"}
                    aria-checked={selected}
                    onClick={() =>
                      isMulti
                        ? toggleMultiAnswer(question.id, option.id)
                        : setSingleAnswer(question.id, option.id)
                    }
                    className={cn(
                      "flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                      selected
                        ? "border-primary bg-primary/8 font-medium text-on-surface"
                        : "border-card-border bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center border",
                        isMulti ? "rounded" : "rounded-full",
                        selected
                          ? "border-primary bg-primary"
                          : "border-outline-variant",
                      )}
                    >
                      {selected && (
                        <span
                          className={cn(
                            "bg-on-primary",
                            isMulti ? "size-2 rounded-sm" : "size-1.5 rounded-full",
                          )}
                        />
                      )}
                    </span>
                    {option.text}
                  </button>
                );
              })}
              {question.type === "multiple-choice" && (
                <p className="text-xs text-on-surface-variant">
                  Select all that apply.
                </p>
              )}
            </div>
          )}
        </fieldset>
      ))}

      {error && (
        <p className="rounded-lg bg-error-container px-3 py-2 text-sm text-on-error-container">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-on-surface-variant">
          {answeredCount}/{quiz.questions.length} answered
        </p>
        <Button
          disabled={!allAnswered || submitting}
          onClick={handleSubmit}
          className="min-h-11 px-6"
        >
          {submitting ? "Grading..." : "Submit Quiz"}
        </Button>
      </div>
    </LearnerCard>
  );
}
