"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@/components/icons/learner";
import { CurriculumLessonTypeIcon } from "@/components/admin/course-builder/curriculum-lesson-ui";
import type { StudentPreviewCourse } from "@/lib/admin/course-builder-to-student-preview";
import { cn } from "@/lib/cn";

interface StudentCourseCurriculumProps {
  course: StudentPreviewCourse;
}

export function StudentCourseCurriculum({ course }: StudentCourseCurriculumProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    course.modules[0]?.id ?? null,
  );

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <h2 className="text-lg font-semibold text-primary">Curriculum</h2>
        <p className="text-sm text-on-surface-variant">
          {course.moduleCount} Modules • {course.lessonCount} Lessons
        </p>
      </div>

      {course.modules.length === 0 ? (
        <p className="rounded-xl border border-dashed border-outline-variant/80 px-4 py-8 text-center text-sm text-on-surface-variant">
          No modules added yet.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {course.modules.map((module) => {
            const isExpanded = expandedId === module.id;

            return (
              <div
                key={module.id}
                className="overflow-hidden rounded-xl border border-card-border bg-surface-container-lowest shadow-card"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : module.id)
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
                    Module {Number(module.number)}: {module.title}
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
                      <p className="py-2 text-sm italic text-on-surface-variant">
                        No lessons in this module yet.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2">
                        {module.lessons.map((lesson) => (
                          <li
                            key={lesson.id}
                            className="flex items-center gap-3 rounded-lg bg-surface-container-low px-3 py-3"
                          >
                            <CurriculumLessonTypeIcon
                              type={lesson.type}
                              className="size-9"
                            />
                            <p className="min-w-0 flex-1 truncate text-sm font-medium text-on-surface">
                              {lesson.indexLabel} {lesson.title}
                            </p>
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
      )}
    </section>
  );
}
