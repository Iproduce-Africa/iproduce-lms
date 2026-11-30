"use client";

import { PlusIcon } from "@/components/icons/admin";
import { ChevronDownIcon, TrashIcon } from "@/components/icons/learner";
import {
  CourseBuilderField,
  courseBuilderInputClassName,
} from "@/components/admin/course-builder/CourseBuilderField";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { FieldTabs } from "@/components/ui/FieldTabs";
import type {
  QuizOption,
  QuizQuestion,
  QuizQuestionType,
} from "@/lib/admin/quiz-lesson";
import {
  changeQuizQuestionType,
  createDefaultQuizQuestion,
  createQuizOptionId,
  quizQuestionTypeLabels,
  quizQuestionTypeOptions,
} from "@/lib/admin/quiz-lesson";
import { cn } from "@/lib/cn";

const inputClassName = `${courseBuilderInputClassName} h-12`;

const trueFalseTabs = [
  { value: "true", label: "True" },
  { value: "false", label: "False" },
] as const;

interface QuizLessonEditorProps {
  questions: QuizQuestion[];
  onChange: (questions: QuizQuestion[]) => void;
}

export function QuizLessonEditor({ questions, onChange }: QuizLessonEditorProps) {
  function updateQuestions(nextQuestions: QuizQuestion[]) {
    onChange(nextQuestions);
  }

  function updateQuestion(updatedQuestion: QuizQuestion) {
    updateQuestions(
      questions.map((question) =>
        question.id === updatedQuestion.id ? updatedQuestion : question,
      ),
    );
  }

  function handleAddQuestion() {
    updateQuestions([
      ...questions.map((question) => ({ ...question, expanded: false })),
      createDefaultQuizQuestion("single-choice"),
    ]);
  }

  function handleRemoveQuestion(questionId: string) {
    updateQuestions(questions.filter((question) => question.id !== questionId));
  }

  return (
    <div className="flex flex-col gap-3">
      {questions.length === 0 ? (
        <p className="rounded-xl border border-dashed border-outline-variant/80 px-4 py-6 text-center text-sm text-on-surface-variant">
          No questions yet. Add your first question below.
        </p>
      ) : (
        questions.map((question, index) => (
          <QuizQuestionCard
            key={question.id}
            question={question}
            index={index}
            onChange={updateQuestion}
            onRemove={() => handleRemoveQuestion(question.id)}
          />
        ))
      )}

      <button
        type="button"
        onClick={handleAddQuestion}
        className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-outline-variant/80 px-4 py-3 text-sm font-medium text-on-surface-variant transition-colors hover:border-secondary hover:bg-surface-container-low hover:text-primary"
      >
        <PlusIcon className="size-4" />
        Add question
      </button>
    </div>
  );
}

interface QuizQuestionCardProps {
  question: QuizQuestion;
  index: number;
  onChange: (question: QuizQuestion) => void;
  onRemove: () => void;
}

function QuizQuestionCard({
  question,
  index,
  onChange,
  onRemove,
}: QuizQuestionCardProps) {
  function updateField<K extends keyof QuizQuestion>(
    field: K,
    value: QuizQuestion[K],
  ) {
    onChange({ ...question, [field]: value });
  }

  function updateOptions(nextOptions: QuizOption[]) {
    onChange({ ...question, options: nextOptions });
  }

  function handleTypeChange(type: QuizQuestionType) {
    onChange(changeQuizQuestionType(question, type));
  }

  return (
    <div className="overflow-hidden rounded-xl border border-card-border bg-surface-container-low">
      <div className="flex items-center gap-2 px-3 py-3">
        <button
          type="button"
          onClick={() => updateField("expanded", !question.expanded)}
          className="min-w-0 flex-1 text-left"
        >
          <p className="text-sm font-medium text-on-surface">
            Question {index + 1}
            {question.prompt.trim() ? `: ${question.prompt}` : ""}
          </p>
          <p className="text-xs text-on-surface-variant">
            {quizQuestionTypeLabels[question.type]}
          </p>
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-error/8 hover:text-error"
          aria-label={`Delete question ${index + 1}`}
        >
          <TrashIcon className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => updateField("expanded", !question.expanded)}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-lowest"
          aria-label={question.expanded ? "Collapse question" : "Expand question"}
        >
          <ChevronDownIcon
            className={cn(
              "size-5 transition-transform",
              question.expanded && "rotate-180",
            )}
          />
        </button>
      </div>

      {question.expanded && (
        <div className="flex flex-col gap-4 border-t border-card-border px-3 py-4">
          <CourseBuilderField label="Question type">
            <DropdownSelect
              value={question.type}
              onChange={handleTypeChange}
              options={quizQuestionTypeOptions}
              ariaLabel="Question type"
              size="compact"
            />
          </CourseBuilderField>

          <CourseBuilderField label="Question">
            <textarea
              value={question.prompt}
              onChange={(event) => updateField("prompt", event.target.value)}
              placeholder="Enter the question prompt"
              className={`${courseBuilderInputClassName} min-h-[5.5rem] resize-y py-3`}
            />
          </CourseBuilderField>

          {(question.type === "single-choice" ||
            question.type === "multiple-choice") && (
            <ChoiceQuestionFields
              question={question}
              onOptionsChange={updateOptions}
            />
          )}

          {question.type === "true-false" && (
            <CourseBuilderField label="Correct answer">
              <FieldTabs
                value={question.correctAnswer === "false" ? "false" : "true"}
                options={[...trueFalseTabs]}
                onChange={(value) => updateField("correctAnswer", value)}
                ariaLabel="Correct answer"
              />
            </CourseBuilderField>
          )}

          {question.type === "short-answer" && (
            <CourseBuilderField label="Correct answer">
              <input
                type="text"
                value={question.correctAnswer}
                onChange={(event) =>
                  updateField("correctAnswer", event.target.value)
                }
                placeholder="Enter the expected answer"
                className={inputClassName}
              />
            </CourseBuilderField>
          )}
        </div>
      )}
    </div>
  );
}

interface ChoiceQuestionFieldsProps {
  question: QuizQuestion;
  onOptionsChange: (options: QuizOption[]) => void;
}

function ChoiceQuestionFields({
  question,
  onOptionsChange,
}: ChoiceQuestionFieldsProps) {
  const isSingleChoice = question.type === "single-choice";

  function updateOption(optionId: string, updates: Partial<QuizOption>) {
    onOptionsChange(
      question.options.map((option) => {
        if (option.id !== optionId) {
          if (isSingleChoice && updates.isCorrect) {
            return { ...option, isCorrect: false };
          }
          return option;
        }
        return { ...option, ...updates };
      }),
    );
  }

  function handleAddOption() {
    onOptionsChange([
      ...question.options,
      {
        id: createQuizOptionId(),
        text: "",
        isCorrect: false,
      },
    ]);
  }

  function handleRemoveOption(optionId: string) {
    if (question.options.length <= 2) return;
    onOptionsChange(question.options.filter((option) => option.id !== optionId));
  }

  return (
    <CourseBuilderField label="Answer options">
      <div className="flex flex-col gap-2">
        {question.options.map((option, optionIndex) => (
          <div key={option.id} className="flex items-center gap-2">
            {isSingleChoice ? (
              <input
                type="radio"
                name={`question-${question.id}-correct`}
                checked={option.isCorrect}
                onChange={() => updateOption(option.id, { isCorrect: true })}
                className="size-4 shrink-0 accent-primary"
                aria-label={`Mark option ${optionIndex + 1} as correct`}
              />
            ) : (
              <input
                type="checkbox"
                checked={option.isCorrect}
                onChange={(event) =>
                  updateOption(option.id, { isCorrect: event.target.checked })
                }
                className="size-4 shrink-0 rounded border-outline-variant accent-primary"
                aria-label={`Mark option ${optionIndex + 1} as correct`}
              />
            )}
            <input
              type="text"
              value={option.text}
              onChange={(event) =>
                updateOption(option.id, { text: event.target.value })
              }
              placeholder={`Option ${optionIndex + 1}`}
              className={`${inputClassName} min-w-0 flex-1`}
            />
            <button
              type="button"
              onClick={() => handleRemoveOption(option.id)}
              disabled={question.options.length <= 2}
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-error/8 hover:text-error disabled:pointer-events-none disabled:opacity-40"
              aria-label={`Remove option ${optionIndex + 1}`}
            >
              <TrashIcon className="size-4" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={handleAddOption}
          className="self-start text-sm font-medium text-primary hover:text-primary-container"
        >
          + Add option
        </button>

        <p className="text-xs text-on-surface-variant">
          {isSingleChoice
            ? "Select one correct answer for real-time scoring."
            : "Select all correct answers for real-time scoring."}
        </p>
      </div>
    </CourseBuilderField>
  );
}
