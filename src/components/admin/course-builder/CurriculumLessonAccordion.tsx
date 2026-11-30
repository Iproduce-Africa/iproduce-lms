"use client";

import dynamic from "next/dynamic";
import { ChevronDownIcon, TrashIcon } from "@/components/icons/learner";
import { GripIcon } from "@/components/icons/admin";
import { AiGenerateFieldControl } from "@/components/admin/course-builder/AiGenerateFieldControl";
import {
  CourseBuilderField,
  courseBuilderInputClassName,
} from "@/components/admin/course-builder/CourseBuilderField";
import { LessonFileUpload } from "@/components/admin/course-builder/LessonFileUpload";
import { PdfLessonUpload } from "@/components/admin/course-builder/PdfLessonUpload";
import { QuizLessonEditor } from "@/components/admin/course-builder/QuizLessonEditor";
import { CurriculumLessonTypeIcon } from "@/components/admin/course-builder/curriculum-lesson-ui";
import { GenerateQuizControl } from "@/components/admin/course-builder/GenerateQuizControl";
import { FieldTabs } from "@/components/ui/FieldTabs";
import { RichTextContent } from "@/components/ui/RichTextContent";
import type {
  CurriculumLesson,
  ImageLessonSource,
  PdfLessonSource,
} from "@/lib/admin/course-curriculum";
import {
  formatFileSize,
  getLessonListMeta,
  lessonTypeLabels,
  normalizeLessonDuration,
} from "@/lib/admin/course-curriculum";
import { formatQuizMeta } from "@/lib/admin/quiz-lesson";
import { isEmptyRichTextHtml } from "@/lib/rich-text-content";
import { uploadAssetToSupabase } from "@/lib/uploads/supabase-assets";
import { cn } from "@/lib/cn";

const RichTextEditor = dynamic(
  () =>
    import("@/components/ui/RichTextEditor").then((mod) => mod.RichTextEditor),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[9.5rem] animate-pulse rounded-xl bg-input-fill" />
    ),
  },
);

function LessonRichTextPreview({ html }: { html: string }) {
  if (isEmptyRichTextHtml(html)) return null;

  return (
    <div className="rounded-xl border border-card-border bg-surface-container-lowest p-4">
      <p className="mb-3 text-xs font-semibold tracking-wide text-on-surface-variant uppercase">
        Learner preview
      </p>
      <RichTextContent html={html} />
    </div>
  );
}

const inputClassName = `${courseBuilderInputClassName} h-12`;

const pdfSourceTabs: Array<{ value: PdfLessonSource; label: string }> = [
  { value: "url", label: "URL" },
  { value: "upload", label: "Upload" },
];

const imageSourceTabs: Array<{ value: ImageLessonSource; label: string }> = [
  { value: "url", label: "URL" },
  { value: "upload", label: "Upload" },
];

interface CurriculumLessonAccordionProps {
  lesson: CurriculumLesson;
  onToggle: () => void;
  onDelete: () => void;
  onChange: (lesson: CurriculumLesson) => void;
  /** Teaching lessons in the parent module — the quiz's source material. */
  moduleLessonCount?: number;
  onGenerateQuiz?: (questionCount: number) => void | Promise<void>;
  quizGenerationError?: string | null;
}

function getRichTextLabel(type: CurriculumLesson["type"]) {
  return type === "text" ? "Lesson content" : "Description";
}

export function CurriculumLessonAccordion({
  lesson,
  onToggle,
  onDelete,
  onChange,
  moduleLessonCount = 0,
  onGenerateQuiz,
  quizGenerationError = null,
}: CurriculumLessonAccordionProps) {
  function updateField<K extends keyof CurriculumLesson>(
    field: K,
    value: CurriculumLesson[K],
  ) {
    onChange({ ...lesson, [field]: value });
  }

  function updateDuration(raw: string) {
    const duration = normalizeLessonDuration(raw);
    onChange({
      ...lesson,
      duration,
      // Keep video list meta in sync with duration for compact display.
      meta: lesson.type === "video" ? duration : lesson.meta,
    });
  }

  return (
    <div className="overflow-hidden rounded-xl border border-card-border bg-surface-container-lowest shadow-card">
      <div className="flex items-center gap-2 px-3 py-3 sm:gap-3">
        <button
          type="button"
          className="hidden cursor-grab text-outline sm:block"
          aria-label={`Reorder ${lesson.title}`}
        >
          <GripIcon className="size-5" />
        </button>
        <CurriculumLessonTypeIcon type={lesson.type} className="size-8" />
        <button
          type="button"
          onClick={onToggle}
          className="min-w-0 flex-1 text-left"
        >
          <p className="truncate text-sm font-medium text-on-surface">
            {lesson.title || "Untitled lesson"}
          </p>
          <p className="text-xs text-on-surface-variant">
            {lessonTypeLabels[lesson.type]} • {getLessonListMeta(lesson)}
          </p>
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete();
          }}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-error/8 hover:text-error"
          aria-label={`Delete ${lesson.title}`}
        >
          <TrashIcon className="size-4" />
        </button>
        <button
          type="button"
          onClick={onToggle}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low"
          aria-label={lesson.expanded ? "Collapse lesson" : "Expand lesson"}
        >
          <ChevronDownIcon
            className={cn(
              "size-5 transition-transform",
              lesson.expanded && "rotate-180",
            )}
          />
        </button>
      </div>

      {lesson.expanded && (
        <div className="flex flex-col gap-4 border-t border-card-border px-3 py-4 sm:px-4">
          <CourseBuilderField
            label={lesson.type === "quiz" ? "Quiz title" : "Lesson title"}
          >
            <input
              type="text"
              value={lesson.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder={
                lesson.type === "quiz"
                  ? "Enter quiz title"
                  : "Enter lesson title"
              }
              className={inputClassName}
            />
          </CourseBuilderField>

          <CourseBuilderField label="Duration">
            <input
              type="text"
              inputMode="numeric"
              value={lesson.duration}
              onChange={(event) => updateField("duration", event.target.value)}
              onBlur={(event) => updateDuration(event.target.value)}
              placeholder="5:00"
              className={inputClassName}
            />
            <p className="text-xs text-on-surface-variant">
              Estimated time in minutes:seconds (e.g. 12:45). Used for Total
              Duration.
            </p>
          </CourseBuilderField>

          {lesson.type === "quiz" && (
            <CourseBuilderField label="Description / Instruction">
              <RichTextEditor
                value={lesson.description}
                onChange={(description) =>
                  updateField("description", description)
                }
                placeholder="Add instructions for learners before they start the quiz..."
                ariaLabel={`Description / Instruction for ${lesson.title}`}
              />
              <AiGenerateFieldControl
                fieldHint="Quiz instructions (HTML rich text)"
                existingContent={lesson.description}
                onApply={(description) => updateField("description", description)}
              />
              <LessonRichTextPreview html={lesson.description} />
            </CourseBuilderField>
          )}

          {lesson.type === "video" && (
            <CourseBuilderField label="Video URL">
              <input
                type="url"
                value={lesson.videoUrl}
                onChange={(event) =>
                  updateField("videoUrl", event.target.value)
                }
                placeholder="https://..."
                className={inputClassName}
              />
            </CourseBuilderField>
          )}

          {lesson.type === "pdf" && (
            <CourseBuilderField label="PDF source">
              <div className="flex flex-col gap-3">
                <FieldTabs
                  value={lesson.pdfSource}
                  options={pdfSourceTabs}
                  onChange={(pdfSource) => onChange({ ...lesson, pdfSource })}
                  ariaLabel="PDF source"
                />
                {lesson.pdfSource === "url" ? (
                  <input
                    type="url"
                    value={lesson.assetUrl}
                    onChange={(event) =>
                      updateField("assetUrl", event.target.value)
                    }
                    placeholder="https://..."
                    className={inputClassName}
                  />
                ) : (
                  <PdfLessonUpload
                    fileName={lesson.pdfFileName}
                    fileSizeLabel={lesson.meta}
                    onChange={(file) => {
                      if (!file) {
                        onChange({
                          ...lesson,
                          pdfFileName: "",
                          assetUrl: "",
                          meta: "0KB",
                        });
                        return;
                      }

                      const pending = {
                        ...lesson,
                        pdfFileName: file.name,
                        assetUrl: "",
                        meta: "Uploading…",
                      };
                      onChange(pending);

                      void uploadAssetToSupabase(file).then((result) => {
                        if (result.ok) {
                          onChange({
                            ...pending,
                            assetUrl: result.url,
                            meta: formatFileSize(file.size),
                          });
                        } else {
                          console.error("PDF upload failed:", result.error);
                          onChange({
                            ...pending,
                            pdfFileName: "",
                            meta: "Upload failed — try again",
                          });
                        }
                      });
                    }}
                  />
                )}
              </div>
            </CourseBuilderField>
          )}

          {lesson.type === "image" && (
            <CourseBuilderField label="Image source">
              <div className="flex flex-col gap-3">
                <FieldTabs
                  value={lesson.imageSource}
                  options={imageSourceTabs}
                  onChange={(imageSource) =>
                    onChange({ ...lesson, imageSource })
                  }
                  ariaLabel="Image source"
                />
                {lesson.imageSource === "url" ? (
                  <input
                    type="url"
                    value={lesson.assetUrl}
                    onChange={(event) =>
                      updateField("assetUrl", event.target.value)
                    }
                    placeholder="https://..."
                    className={inputClassName}
                  />
                ) : (
                  <LessonFileUpload
                    fileName={lesson.imageFileName}
                    fileSizeLabel={lesson.meta}
                    accept="image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp,.gif"
                    emptyLabel="Click to upload image"
                    emptyHint="PNG, JPG, or WebP up to 10MB"
                    replaceLabel="Replace image"
                    variant="image"
                    onChange={(file) => {
                      if (!file) {
                        onChange({
                          ...lesson,
                          imageFileName: "",
                          assetUrl: "",
                          meta: "Image",
                        });
                        return;
                      }

                      const pending = {
                        ...lesson,
                        imageFileName: file.name,
                        assetUrl: "",
                        meta: "Uploading…",
                      };
                      onChange(pending);

                      void uploadAssetToSupabase(file, "lesson-images").then(
                        (result) => {
                          if (result.ok) {
                            onChange({
                              ...pending,
                              assetUrl: result.url,
                              meta: formatFileSize(file.size),
                            });
                          } else {
                            console.error("Image upload failed:", result.error);
                            onChange({
                              ...pending,
                              imageFileName: "",
                              meta: "Upload failed — try again",
                            });
                          }
                        },
                      );
                    }}
                  />
                )}
              </div>
            </CourseBuilderField>
          )}

          {lesson.type === "quiz" && (
            <CourseBuilderField label="Questions">
              {onGenerateQuiz && (
                <div className="mb-2 flex justify-end">
                  <GenerateQuizControl
                    lessonCount={moduleLessonCount}
                    label="Regenerate quiz with AI"
                    hint={
                      moduleLessonCount > 0
                        ? `Covers all ${moduleLessonCount} lesson${moduleLessonCount === 1 ? "" : "s"} in this module.`
                        : undefined
                    }
                    error={quizGenerationError}
                    onGenerate={onGenerateQuiz}
                  />
                </div>
              )}
              <QuizLessonEditor
                questions={lesson.quizQuestions}
                onChange={(quizQuestions) =>
                  onChange({
                    ...lesson,
                    quizQuestions,
                    meta: formatQuizMeta(quizQuestions.length),
                  })
                }
              />
            </CourseBuilderField>
          )}

          {lesson.type !== "quiz" && (
            <CourseBuilderField label={getRichTextLabel(lesson.type)}>
              <RichTextEditor
                value={lesson.description}
                onChange={(description) =>
                  updateField("description", description)
                }
                placeholder={
                  lesson.type === "text"
                    ? "Write the lesson content..."
                    : "Add a description for this lesson..."
                }
                ariaLabel={`${getRichTextLabel(lesson.type)} for ${lesson.title}`}
              />
              <AiGenerateFieldControl
                fieldHint={`${getRichTextLabel(lesson.type)} (HTML rich text)`}
                existingContent={lesson.description}
                onApply={(description) => updateField("description", description)}
              />
              <LessonRichTextPreview html={lesson.description} />
            </CourseBuilderField>
          )}
        </div>
      )}
    </div>
  );
}
