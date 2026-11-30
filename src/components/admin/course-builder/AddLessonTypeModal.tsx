"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "@/components/icons/learner";
import { CurriculumLessonTypeIcon } from "@/components/admin/course-builder/curriculum-lesson-ui";
import { Button } from "@/components/ui/Button";
import type { CurriculumLessonType } from "@/lib/admin/course-curriculum";
import { lessonTypeOptions } from "@/lib/admin/course-curriculum";

interface AddLessonTypeModalProps {
  open: boolean;
  moduleLabel?: string;
  onClose: () => void;
  onSelect: (type: CurriculumLessonType) => void;
}

export function AddLessonTypeModal({
  open,
  moduleLabel,
  onClose,
  onSelect,
}: AddLessonTypeModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }}
        className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-lesson-modal-title"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        className="relative w-full max-w-lg rounded-2xl bg-surface-container-lowest p-5 shadow-modal sm:p-6"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="add-lesson-modal-title"
              className="text-lg font-bold text-on-surface sm:text-xl"
            >
              Add lesson
            </h2>
            <p className="text-sm text-on-surface-variant">
              {moduleLabel
                ? `Choose a lesson type for ${moduleLabel}.`
                : "Choose the type of lesson you want to add."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low hover:text-on-surface-variant"
            aria-label="Close"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {lessonTypeOptions.map((option) => (
            <button
              key={option.type}
              type="button"
              onClick={() => onSelect(option.type)}
              className="flex items-start gap-3 rounded-xl border border-card-border bg-surface-container-low px-4 py-4 text-left transition-colors hover:border-secondary hover:bg-surface-container-lowest"
            >
              <CurriculumLessonTypeIcon type={option.type} className="size-10" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-sm font-semibold text-on-surface">
                  {option.label}
                </span>
                <span className="text-xs leading-relaxed text-on-surface-variant">
                  {option.description}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <Button variant="outline" onClick={onClose} className="min-h-11">
            Cancel
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
