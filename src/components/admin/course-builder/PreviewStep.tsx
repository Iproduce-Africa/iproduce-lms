"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons/learner";
import { CourseBuilderStepper } from "@/components/admin/course-builder/CourseBuilderStepper";
import { PreviewCurriculumStructure } from "@/components/admin/course-builder/PreviewCurriculumStructure";
import {
  PreviewCourseSummaryCard,
  PreviewInstructorCard,
} from "@/components/admin/course-builder/PreviewSidebar";
import { Button } from "@/components/ui/Button";
import type { CourseBuilderBasicInfo } from "@/lib/admin/course-builder";
import type { CourseBuilderCurriculum } from "@/lib/admin/course-curriculum";
import { buildCoursePreview } from "@/lib/admin/course-preview";

interface PreviewStepProps {
  basicInfo: CourseBuilderBasicInfo;
  curriculum: CourseBuilderCurriculum;
  onBack: () => void;
  onContinue: () => void;
  onSaveDraft?: () => void;
}

export function PreviewStep({
  basicInfo,
  curriculum,
  onBack,
  onContinue,
  onSaveDraft,
}: PreviewStepProps) {
  const preview = buildCoursePreview(basicInfo, curriculum);

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-primary md:text-[1.75rem]">
            Course Preview
          </h1>
          <p className="text-sm text-on-surface-variant md:text-base">
            Step 3: Review how your course will look to students.
          </p>
        </div>
      </div>

      <CourseBuilderStepper currentStep={3} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:items-start lg:gap-8 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="hidden flex-col gap-4 lg:sticky lg:top-6 lg:flex">
          <PreviewCourseSummaryCard preview={preview} />
          <PreviewInstructorCard instructor={preview.instructor} />
        </aside>

        <div className="flex min-w-0 flex-col gap-6 lg:gap-8">
          <div className="flex flex-col gap-4 lg:hidden">
            <PreviewCourseSummaryCard preview={preview} />
            <PreviewInstructorCard instructor={preview.instructor} />
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold leading-tight text-primary sm:text-3xl lg:text-[2rem]">
              {preview.title}
            </h2>
            <div className="flex flex-col gap-4 text-sm leading-relaxed text-on-surface-variant sm:text-base">
              {preview.descriptionParagraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 48)}>{paragraph}</p>
              ))}
            </div>
          </div>

          <PreviewCurriculumStructure modules={preview.modules} />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-card-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="secondary"
          onClick={onBack}
          className="w-full sm:w-auto"
        >
          <ChevronLeftIcon className="size-5" />
          Back
        </Button>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <button
            type="button"
            onClick={onSaveDraft}
            className="text-center text-sm font-semibold text-on-surface-variant transition-colors hover:text-primary sm:text-left"
          >
            Save as Draft
          </button>

          <Button onClick={onContinue} className="w-full sm:w-auto">
            Continue to Publish
            <ChevronRightIcon className="size-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
