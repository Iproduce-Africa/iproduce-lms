"use client";

import { useRef, useState } from "react";
import { SparkleIcon } from "@/components/icons/learner";
import { UploadFileIcon } from "@/components/icons/admin";
import { AdminCard } from "@/components/admin/AdminCard";
import { Button } from "@/components/ui/Button";
import { generateCurriculumFromSyllabus } from "@/lib/admin/ai/client";
import type { CourseBuilderCurriculum } from "@/lib/admin/course-curriculum";
import { cn } from "@/lib/cn";

interface CurriculumAiAssistantProps {
  courseTitle?: string;
  courseDescription?: string;
  hasExistingCurriculum: boolean;
  onReplaceCurriculum: (curriculum: CourseBuilderCurriculum) => void;
}

export function CurriculumAiAssistant({
  courseTitle,
  courseDescription,
  hasExistingCurriculum,
  onReplaceCurriculum,
}: CurriculumAiAssistantProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function acceptFile(next: File | null) {
    setError(null);
    if (!next) {
      setFile(null);
      return;
    }

    const isPdf =
      next.type === "application/pdf" ||
      next.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setFile(null);
      setError("Please upload a PDF syllabus.");
      return;
    }

    if (next.size > 15 * 1024 * 1024) {
      setFile(null);
      setError("PDF must be 15MB or smaller.");
      return;
    }

    setFile(next);
  }

  async function handleGenerate() {
    if (!file || isGenerating) return;

    if (hasExistingCurriculum) {
      const confirmed = window.confirm(
        "This will replace the current curriculum modules and lessons with the AI-generated structure. Continue?",
      );
      if (!confirmed) return;
    }

    setIsGenerating(true);
    setError(null);

    const result = await generateCurriculumFromSyllabus({
      file,
      courseTitle,
      courseDescription,
    });

    setIsGenerating(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onReplaceCurriculum(result.curriculum);
  }

  return (
    <AdminCard className="flex flex-col gap-4 bg-surface-container-low p-4 shadow-none sm:p-5">
      <div className="flex items-center gap-2">
        <SparkleIcon className="size-5 text-primary" />
        <h2 className="text-base font-semibold text-on-surface">AI Assistant</h2>
      </div>
      <p className="text-sm leading-relaxed text-on-surface-variant">
        Upload a syllabus PDF to generate modules, lessons, and starter content
        for this new course.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        onChange={(event) => {
          acceptFile(event.target.files?.[0] ?? null);
          event.target.value = "";
        }}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          acceptFile(event.dataTransfer.files?.[0] ?? null);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors",
          isDragging
            ? "border-secondary bg-secondary-container/20"
            : "border-outline-variant/60 bg-surface-container-lowest hover:border-secondary",
        )}
      >
        <UploadFileIcon className="size-6 text-outline" />
        {file ? (
          <>
            <span className="text-sm font-medium text-on-surface">
              {file.name}
            </span>
            <span className="text-xs text-on-surface-variant">
              Click or drop to replace
            </span>
          </>
        ) : (
          <span className="text-sm text-outline">Drop PDF Syllabus here</span>
        )}
      </button>

      {error && (
        <p className="text-sm text-error" role="alert">
          {error}
        </p>
      )}

      <Button
        fullWidth
        disabled={!file || isGenerating}
        onClick={() => void handleGenerate()}
      >
        {isGenerating ? "Generating…" : "Generate Content"}
      </Button>
    </AdminCard>
  );
}
