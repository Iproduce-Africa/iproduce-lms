"use client";

import { useState } from "react";
import { SparkleIcon } from "@/components/icons/learner";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { cn } from "@/lib/cn";

const quizCountOptions = [3, 5, 8, 10, 15];

const countSelectOptions = quizCountOptions.map((count) => ({
  value: String(count),
  label: `${count} questions`,
}));

/** Enough questions to reach every lesson, without turning into an exam. */
function suggestedCount(lessonCount: number) {
  const target = Math.max(3, lessonCount * 2);
  return (
    quizCountOptions.find((option) => option >= target) ??
    quizCountOptions[quizCountOptions.length - 1]
  );
}

interface GenerateQuizControlProps {
  /** Teaching lessons in the module — drives the default question count. */
  lessonCount: number;
  label: string;
  hint?: string;
  error?: string | null;
  onGenerate: (questionCount: number) => void | Promise<void>;
}

/**
 * Question-count picker plus the generate action. Quizzes are generated per
 * module, so this appears on the module and on an existing module quiz.
 */
export function GenerateQuizControl({
  lessonCount,
  label,
  hint,
  error = null,
  onGenerate,
}: GenerateQuizControlProps) {
  // Until the author picks a count, follow the module as lessons are added.
  const [chosenCount, setChosenCount] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const questionCount = chosenCount ?? suggestedCount(lessonCount);

  async function handleGenerate() {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      await onGenerate(questionCount);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex items-center gap-2">
        <DropdownSelect
          value={String(questionCount)}
          onChange={(next) => setChosenCount(Number(next))}
          options={countSelectOptions}
          ariaLabel="Number of quiz questions to generate"
          size="compact"
          className="w-36"
          // Frozen mid-request so the count cannot drift from the generation
          // already running.
          disabled={isGenerating}
        />
        <button
          type="button"
          disabled={isGenerating}
          onClick={() => void handleGenerate()}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-primary transition-colors hover:bg-secondary-container/30 disabled:opacity-60"
        >
          <SparkleIcon className={cn("size-4", isGenerating && "animate-pulse")} />
          {isGenerating ? "Generating quiz…" : label}
        </button>
      </div>
      {hint && !isGenerating && !error && (
        <p className="text-xs text-on-surface-variant">{hint}</p>
      )}
      {error && !isGenerating && (
        <p className="text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
