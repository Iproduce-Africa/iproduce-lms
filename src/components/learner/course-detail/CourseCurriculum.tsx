"use client";

import { useState } from "react";
import { ChevronDownIcon, LockIcon } from "@/components/icons/learner";
import type { CourseDetail } from "@/lib/learner/course-detail-data";
import { cn } from "@/lib/cn";

interface CourseCurriculumProps {
  course: CourseDetail;
}

export function CourseCurriculum({ course }: CourseCurriculumProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-primary">Curriculum</h2>
        <p className="text-sm text-on-surface-variant">
          {course.moduleCount} Modules • {course.lessonCount} Lessons
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {course.modules.map((module) => {
          const isLocked = module.locked;
          const isExpanded = expandedId === module.id;

          return (
            <div
              key={module.id}
              className="overflow-hidden rounded-md border border-card-border bg-surface-container-lowest shadow-card"
            >
              <button
                type="button"
                disabled={isLocked}
                onClick={() =>
                  !isLocked &&
                  setExpandedId(isExpanded ? null : module.id)
                }
                className={cn(
                  "flex w-full items-center gap-4 px-4 py-4 text-left transition-colors sm:px-5",
                  !isLocked && "hover:bg-surface-container-low",
                  isLocked && "cursor-not-allowed opacity-80",
                )}
              >
                <span className="text-sm font-bold text-on-surface-variant">
                  {module.number}
                </span>
                <span className="flex-1 font-medium text-on-surface">
                  {module.title}
                </span>
                {isLocked ? (
                  <LockIcon className="size-5 text-on-surface-variant" />
                ) : (
                  <ChevronDownIcon
                    className={cn(
                      "size-5 text-on-surface-variant transition-transform",
                      isExpanded && "rotate-180",
                    )}
                  />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
