"use client";

import { CheckIcon } from "@/components/icons/learner";
import { courseBuilderSteps } from "@/lib/admin/course-builder";
import { cn } from "@/lib/cn";

interface CourseBuilderStepperProps {
  currentStep: number;
}

export function CourseBuilderStepper({ currentStep }: CourseBuilderStepperProps) {
  return (
    <nav aria-label="Course creation progress" className="-mx-1 overflow-x-auto px-1 pb-1">
      <ol className="flex min-w-max items-start justify-center gap-0 sm:min-w-0 sm:w-full">
        {courseBuilderSteps.map((step, index) => {
          const isActive = step.id === currentStep;
          const isComplete = step.id < currentStep;
          const isLast = index === courseBuilderSteps.length - 1;

          return (
            <li key={step.id} className="flex items-start">
              <div className="flex w-[5.5rem] flex-col items-center sm:w-[7rem] md:min-w-[7.5rem]">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors sm:size-9",
                    isActive || isComplete
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container text-outline",
                  )}
                >
                  {isComplete ? <CheckIcon className="size-4" /> : step.id}
                </span>
                <span
                  className={cn(
                    "mt-2 line-clamp-2 text-center text-[10px] leading-tight font-medium transition-colors sm:text-xs md:text-sm",
                    isActive || isComplete
                      ? isActive
                        ? "font-semibold text-primary"
                        : "text-on-surface-variant"
                      : "text-outline",
                    isActive && "underline decoration-2 underline-offset-4",
                  )}
                >
                  {step.label}
                </span>
              </div>

              {!isLast && (
                <span
                  aria-hidden
                  className={cn(
                    "mx-1 mt-4 h-px w-6 shrink-0 bg-outline-variant sm:mx-2 sm:w-10 md:mx-3 md:w-16 lg:w-20",
                    (isComplete || isActive) && "bg-secondary/60",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
