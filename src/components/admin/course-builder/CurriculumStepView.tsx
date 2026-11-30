"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  TrashIcon,
} from "@/components/icons/learner";
import {
  CloudCheckIcon,
  GripIcon,
  PencilIcon,
  PlusIcon,
} from "@/components/icons/admin";
import { AdminCard } from "@/components/admin/AdminCard";
import { AddLessonTypeModal } from "@/components/admin/course-builder/AddLessonTypeModal";
import { CourseBuilderStepper } from "@/components/admin/course-builder/CourseBuilderStepper";
import { courseBuilderInputClassName } from "@/components/admin/course-builder/CourseBuilderField";
import { CurriculumAiAssistant } from "@/components/admin/course-builder/CurriculumAiAssistant";
import { CurriculumLessonAccordion } from "@/components/admin/course-builder/CurriculumLessonAccordion";
import { GenerateQuizControl } from "@/components/admin/course-builder/GenerateQuizControl";
import { Button } from "@/components/ui/Button";
import type {
  CourseBuilderCurriculum,
  CurriculumLesson,
  CurriculumLessonType,
} from "@/lib/admin/course-curriculum";
import {
  formatModuleNumber,
  getCurriculumStats,
} from "@/lib/admin/course-curriculum";
import { cn } from "@/lib/cn";

interface CurriculumStepViewProps {
  curriculum: CourseBuilderCurriculum;
  isNewCourse?: boolean;
  courseTitle?: string;
  courseDescription?: string;
  onToggleModule: (moduleId: string) => void;
  onAddModule: () => void;
  onAddLesson: (moduleId: string, type: CurriculumLessonType) => void;
  onToggleLesson: (moduleId: string, lessonId: string) => void;
  onUpdateLesson: (moduleId: string, lesson: CurriculumLesson) => void;
  onDeleteLesson: (moduleId: string, lessonId: string) => void;
  onDeleteModule: (moduleId: string) => void;
  onUpdateModule: (moduleId: string, title: string) => void;
  onReplaceCurriculum: (curriculum: CourseBuilderCurriculum) => void;
  onGenerateModuleQuiz?: (
    moduleId: string,
    questionCount: number,
    targetLessonId?: string,
  ) => void | Promise<void>;
  quizError?: {
    moduleId: string;
    lessonId: string | null;
    message: string;
  } | null;
  onBack: () => void;
  onContinue: () => void;
  onPreviewAsStudent: () => void;
}

export function CurriculumStepView({
  curriculum,
  isNewCourse = false,
  courseTitle,
  courseDescription,
  onToggleModule,
  onAddModule,
  onAddLesson,
  onToggleLesson,
  onUpdateLesson,
  onDeleteLesson,
  onDeleteModule,
  onUpdateModule,
  onReplaceCurriculum,
  onGenerateModuleQuiz,
  quizError,
  onBack,
  onContinue,
  onPreviewAsStudent,
}: CurriculumStepViewProps) {
  const stats = getCurriculumStats(curriculum);
  const [addLessonModuleId, setAddLessonModuleId] = useState<string | null>(null);
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [editingModuleTitle, setEditingModuleTitle] = useState("");
  const moduleTitleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editingModuleId) return;
    moduleTitleInputRef.current?.focus();
    moduleTitleInputRef.current?.select();
  }, [editingModuleId]);

  function startEditingModule(moduleId: string, title: string) {
    setEditingModuleId(moduleId);
    setEditingModuleTitle(title);
  }

  function commitEditingModule() {
    if (!editingModuleId) return;
    onUpdateModule(
      editingModuleId,
      editingModuleTitle.trim() || "Untitled module",
    );
    setEditingModuleId(null);
    setEditingModuleTitle("");
  }

  function cancelEditingModule() {
    setEditingModuleId(null);
    setEditingModuleTitle("");
  }

  const addLessonModule = addLessonModuleId
    ? curriculum.modules.find((module) => module.id === addLessonModuleId)
    : undefined;
  const addLessonModuleIndex = addLessonModule
    ? curriculum.modules.findIndex((module) => module.id === addLessonModuleId)
    : -1;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-primary md:text-[1.75rem]">
            Course Curriculum
          </h1>
          <p className="text-sm text-on-surface-variant md:text-base">
            Step 2: Build your course structure and add content.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:gap-3">
          <Button variant="secondary" onClick={onBack} className="w-full sm:w-auto">
            Back
          </Button>
          <Button onClick={onContinue} className="w-full sm:w-auto">
            Continue to Preview
            <ChevronRightIcon className="size-5" />
          </Button>
        </div>
      </div>

      <CourseBuilderStepper currentStep={2} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex flex-col gap-4">
          {curriculum.modules.map((module, index) => {
            const isExpanded = module.expanded;
            const isEditingTitle = editingModuleId === module.id;
            // Quiz lessons hold questions, not teaching material.
            const teachingLessonCount = module.lessons.filter(
              (lesson) => lesson.type !== "quiz",
            ).length;
            const hasModuleQuiz = module.lessons.some(
              (lesson) => lesson.type === "quiz",
            );

            return (
              <AdminCard key={module.id} className="overflow-hidden">
                <div className="flex items-center gap-2 border-b border-card-border px-3 py-3.5 sm:gap-3 sm:px-4">
                  <button
                    type="button"
                    className="hidden cursor-grab text-outline hover:text-on-surface-variant sm:block"
                    aria-label={`Reorder module ${module.title}`}
                  >
                    <GripIcon className="size-5" />
                  </button>
                  <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleModule(module.id)}
                      className="shrink-0 text-[10px] font-bold tracking-wider text-outline uppercase sm:text-[11px]"
                    >
                      Module {formatModuleNumber(index)}
                    </button>
                    {isEditingTitle ? (
                      <input
                        ref={moduleTitleInputRef}
                        type="text"
                        value={editingModuleTitle}
                        onChange={(event) =>
                          setEditingModuleTitle(event.target.value)
                        }
                        onBlur={commitEditingModule}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            commitEditingModule();
                          }
                          if (event.key === "Escape") {
                            event.preventDefault();
                            cancelEditingModule();
                          }
                        }}
                        className={`${courseBuilderInputClassName} h-9 min-w-0 flex-1 px-3 text-sm font-semibold`}
                        aria-label={`Rename module ${formatModuleNumber(index)}`}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleModule(module.id)}
                        className="min-w-0 flex-1 truncate text-left text-sm font-semibold text-on-surface"
                      >
                        {module.title}
                      </button>
                    )}
                  </div>
                  {!isExpanded && module.lessons.length > 0 && (
                    <span className="hidden shrink-0 rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface-variant sm:inline-flex">
                      {module.lessons.length} Lessons
                    </span>
                  )}
                  <div className="flex shrink-0 items-center gap-1">
                    {isExpanded && (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditingModule(module.id, module.title)}
                          className={cn(
                            "flex size-8 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low hover:text-on-surface-variant",
                            isEditingTitle && "bg-surface-container-low text-primary",
                          )}
                          aria-label={`Edit ${module.title}`}
                        >
                          <PencilIcon className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteModule(module.id)}
                          className="flex size-8 items-center justify-center rounded-lg text-outline hover:bg-error/8 hover:text-error"
                          aria-label={`Delete ${module.title}`}
                        >
                          <TrashIcon className="size-4" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleModule(module.id)}
                      className="flex size-8 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low"
                      aria-label={isExpanded ? "Collapse module" : "Expand module"}
                    >
                      <ChevronDownIcon
                        className={cn(
                          "size-5 transition-transform",
                          isExpanded && "rotate-180",
                        )}
                      />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="flex flex-col gap-3 p-3 sm:p-4">
                    {module.lessons.length === 0 ? (
                      <p className="py-4 text-center text-sm italic text-on-surface-variant">
                        No lessons added to this module yet.
                      </p>
                    ) : (
                      module.lessons.map((lesson) => (
                        <CurriculumLessonAccordion
                          key={lesson.id}
                          lesson={lesson}
                          onToggle={() => onToggleLesson(module.id, lesson.id)}
                          onDelete={() => onDeleteLesson(module.id, lesson.id)}
                          onChange={(updatedLesson) =>
                            onUpdateLesson(module.id, updatedLesson)
                          }
                          moduleLessonCount={teachingLessonCount}
                          onGenerateQuiz={
                            onGenerateModuleQuiz
                              ? (questionCount) =>
                                  onGenerateModuleQuiz(
                                    module.id,
                                    questionCount,
                                    lesson.id,
                                  )
                              : undefined
                          }
                          quizGenerationError={
                            quizError?.lessonId === lesson.id
                              ? quizError.message
                              : null
                          }
                        />
                      ))
                    )}

                    <button
                      type="button"
                      onClick={() => setAddLessonModuleId(module.id)}
                      className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-outline-variant/80 px-4 py-3 text-sm font-medium text-on-surface-variant transition-colors hover:border-secondary hover:bg-surface-container-low hover:text-primary"
                    >
                      <PlusIcon className="size-4" />
                      Add Lesson to Module {formatModuleNumber(index)}
                    </button>

                    {onGenerateModuleQuiz &&
                      !hasModuleQuiz &&
                      teachingLessonCount > 0 && (
                        <div className="flex justify-end">
                          <GenerateQuizControl
                            lessonCount={teachingLessonCount}
                            label="Generate quiz with AI"
                            hint={`Covers all ${teachingLessonCount} lesson${teachingLessonCount === 1 ? "" : "s"} in this module.`}
                            error={
                              quizError?.moduleId === module.id &&
                              !quizError.lessonId
                                ? quizError.message
                                : null
                            }
                            onGenerate={(questionCount) =>
                              onGenerateModuleQuiz(module.id, questionCount)
                            }
                          />
                        </div>
                      )}
                  </div>
                )}
              </AdminCard>
            );
          })}

          <button
            type="button"
            onClick={onAddModule}
            className="flex items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-secondary/40 bg-secondary-container/15 px-5 py-3.5 text-center transition-colors hover:border-secondary hover:bg-secondary-container/25"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-container-lowest text-primary shadow-sm">
              <PlusIcon className="size-4" />
            </span>
            <span className="text-sm font-semibold text-primary">
              Create New Module
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <AdminCard className="p-4 sm:p-5">
            <h2 className="mb-4 text-base font-semibold text-primary">
              Curriculum Overview
            </h2>
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Total Modules</span>
                <span className="font-semibold text-on-surface">
                  {String(stats.totalModules).padStart(2, "0")}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Total Duration</span>
                <span className="font-semibold text-on-surface">
                  {stats.totalDurationLabel}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-container">
                <div
                  className="h-full rounded-full bg-tertiary-container"
                  style={{ width: `${stats.videoPercent || 35}%` }}
                />
              </div>
              <p className="text-xs text-on-surface-variant">
                Structure: {stats.structureLabel}
              </p>
            </div>
          </AdminCard>

          {isNewCourse && (
            <CurriculumAiAssistant
              courseTitle={courseTitle}
              courseDescription={courseDescription}
              hasExistingCurriculum={curriculum.modules.some(
                (module) => module.lessons.length > 0,
              )}
              onReplaceCurriculum={onReplaceCurriculum}
            />
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-card-border pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-2 text-sm text-on-surface-variant">
          <CloudCheckIcon className="size-5 shrink-0 text-secondary" />
          All changes saved (2 mins ago)
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <button
            type="button"
            onClick={onPreviewAsStudent}
            className="text-center text-sm font-semibold text-primary hover:text-primary-container sm:text-left"
          >
            Preview as Student
          </button>
          <Button onClick={onContinue} className="w-full sm:w-auto">
            Save &amp; Continue
            <ChevronRightIcon className="size-5" />
          </Button>
        </div>
      </div>

      <AddLessonTypeModal
        open={addLessonModuleId !== null}
        moduleLabel={
          addLessonModule && addLessonModuleIndex >= 0
            ? `Module ${formatModuleNumber(addLessonModuleIndex)}`
            : undefined
        }
        onClose={() => setAddLessonModuleId(null)}
        onSelect={(type) => {
          if (!addLessonModuleId) return;
          onAddLesson(addLessonModuleId, type);
          setAddLessonModuleId(null);
        }}
      />
    </div>
  );
}
