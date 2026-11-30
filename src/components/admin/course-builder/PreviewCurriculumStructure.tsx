"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@/components/icons/learner";
import { CurriculumLessonTypeIcon } from "@/components/admin/course-builder/curriculum-lesson-ui";
import type { CoursePreviewModule } from "@/lib/admin/course-preview";
import { cn } from "@/lib/cn";

interface PreviewCurriculumStructureProps {
  modules: CoursePreviewModule[];
}

export function PreviewCurriculumStructure({
  modules,
}: PreviewCurriculumStructureProps) {
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(
    modules[0]?.id ?? null,
  );

  if (modules.length === 0) {
    return (
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-primary sm:text-xl">
          Curriculum Structure
        </h2>
        <p className="rounded-2xl border border-dashed border-outline-variant/80 px-4 py-8 text-center text-sm text-on-surface-variant">
          Add modules and lessons in the Curriculum step to preview the course
          structure here.
        </p>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-primary sm:text-xl">
        Curriculum Structure
      </h2>

      <div className="flex flex-col gap-3">
        {modules.map((module, index) => {
          const isExpanded = expandedModuleId === module.id;

          return (
            <div
              key={module.id}
              className="overflow-hidden rounded-2xl border border-card-border bg-surface-container-lowest shadow-card"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedModuleId(isExpanded ? null : module.id)
                }
                className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-container-low sm:gap-4 sm:px-5"
              >
                <ChevronDownIcon
                  className={cn(
                    "size-5 shrink-0 text-on-surface-variant transition-transform",
                    isExpanded && "rotate-180",
                  )}
                />
                <span className="min-w-0 flex-1 text-sm font-semibold text-on-surface sm:text-base">
                  Module {index + 1}: {module.title}
                </span>
                <span className="hidden shrink-0 text-xs font-medium text-on-surface-variant sm:inline">
                  {module.lessonCount} Lesson{module.lessonCount === 1 ? "" : "s"}
                  {module.durationLabel ? ` • ${module.durationLabel}` : ""}
                </span>
              </button>

              {isExpanded && (
                <div className="border-t border-card-border px-4 py-3 sm:px-5">
                  <p className="mb-3 text-xs font-medium text-on-surface-variant sm:hidden">
                    {module.lessonCount} Lesson{module.lessonCount === 1 ? "" : "s"}
                    {module.durationLabel ? ` • ${module.durationLabel}` : ""}
                  </p>
                  {module.lessons.length === 0 ? (
                    <p className="py-3 text-sm italic text-on-surface-variant">
                      No lessons in this module yet.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {module.lessons.map((lesson) => (
                        <li
                          key={lesson.id}
                          className="flex items-center gap-3 rounded-xl bg-surface-container-low px-3 py-3"
                        >
                          <CurriculumLessonTypeIcon
                            type={lesson.type}
                            className="size-9"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-on-surface">
                              {lesson.indexLabel} {lesson.title}
                            </p>
                          </div>
                          <span className="shrink-0 text-xs font-medium text-on-surface-variant">
                            {lesson.metaLabel}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
