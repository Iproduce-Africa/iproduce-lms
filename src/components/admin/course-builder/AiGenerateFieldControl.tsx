"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { SparkleIcon, XIcon } from "@/components/icons/learner";
import { Button } from "@/components/ui/Button";
import { courseBuilderTextareaClassName } from "@/components/admin/course-builder/CourseBuilderField";
import { generateFieldText } from "@/lib/admin/ai/client";
import { cn } from "@/lib/cn";

interface AiGenerateFieldControlProps {
  fieldHint: string;
  existingContent?: string;
  onApply: (text: string) => void;
  className?: string;
}

export function AiGenerateFieldControl({
  fieldHint,
  existingContent,
  onApply,
  className,
}: AiGenerateFieldControlProps) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isGenerating) setOpen(false);
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, isGenerating]);

  async function handleGenerate() {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);

    const result = await generateFieldText({
      prompt: prompt.trim(),
      fieldHint,
      existingContent,
    });

    setIsGenerating(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onApply(result.text);
    setPrompt("");
    setOpen(false);
  }

  return (
    <>
      <div className={cn("flex justify-end", className)}>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-secondary-container/30"
        >
          <SparkleIcon className="size-3.5" />
          Generate with AI
        </button>
      </div>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
              type="button"
              aria-label="Close dialog"
              disabled={isGenerating}
              onClick={() => {
                if (!isGenerating) setOpen(false);
              }}
              className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ai-generate-field-title"
              className="relative w-full max-w-md rounded-2xl bg-surface-container-lowest p-5 shadow-modal sm:p-6"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h2
                    id="ai-generate-field-title"
                    className="inline-flex items-center gap-2 text-lg font-bold text-on-surface"
                  >
                    <SparkleIcon className="size-5 text-primary" />
                    Generate with AI
                  </h2>
                  <p className="text-sm text-on-surface-variant">
                    Briefly describe what you want written for this field.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setOpen(false)}
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low"
                  aria-label="Close"
                >
                  <XIcon className="size-5" />
                </button>
              </div>

              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="e.g. A short intro covering learning outcomes and who this course is for"
                rows={4}
                disabled={isGenerating}
                className={courseBuilderTextareaClassName}
              />

              {error && (
                <p className="mt-2 text-sm text-error" role="alert">
                  {error}
                </p>
              )}

              <div className="mt-4 flex justify-end gap-2">
                <Button
                  variant="outline"
                  disabled={isGenerating}
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  disabled={!prompt.trim() || isGenerating}
                  onClick={() => void handleGenerate()}
                >
                  {isGenerating ? "Generating…" : "Generate"}
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
