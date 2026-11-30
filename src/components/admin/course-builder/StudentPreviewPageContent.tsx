"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeftIcon } from "@/components/icons/learner";
import { StudentPreviewView } from "@/components/admin/course-builder/StudentPreviewView";
import { Button } from "@/components/ui/Button";
import { loadCourseBuilderDraft, type CourseBuilderDraft } from "@/lib/admin/course-builder-draft";
import { mapCourseBuilderDraftToStudentPreview } from "@/lib/admin/course-builder-to-student-preview";
import { useCourseWorkspace } from "@/lib/course-workspace-context";

export function StudentPreviewPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { coursesPath } = useCourseWorkspace();
  const [draft, setDraft] = useState<CourseBuilderDraft | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const returnStep = searchParams.get("returnStep") ?? "2";
  const courseId = searchParams.get("courseId");
  const returnUrl = courseId
    ? `${coursesPath}/${courseId}/edit?step=${returnStep}`
    : `${coursesPath}/new?step=${returnStep}`;

  useEffect(() => {
    // Deferred so sessionStorage is read after hydration; the timeout
    // callback (not the effect body) owns the state updates.
    const timer = setTimeout(() => {
      // Drafts are keyed by course id; an edit draft will not load without
      // it, which is why the preview link carries the id through.
      const loadedDraft = loadCourseBuilderDraft(courseId ?? undefined);
      setDraft(loadedDraft);
      setIsLoading(false);

      if (!loadedDraft) {
        router.replace(returnUrl);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [router, returnUrl, courseId]);

  if (isLoading) {
    return (
      <div className="flex min-h-[20rem] items-center justify-center text-sm text-on-surface-variant">
        Loading student preview...
      </div>
    );
  }

  if (!draft) {
    return null;
  }

  const course = mapCourseBuilderDraftToStudentPreview(draft);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 pb-8 lg:gap-8 lg:p-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-secondary/25 bg-secondary-container/15 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-bold tracking-[0.14em] text-secondary uppercase">
            Student preview
          </p>
          <p className="text-sm text-on-surface-variant">
            This is how learners will see your course catalog page. Actions are
            disabled in preview mode.
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => router.push(returnUrl)}
          className="w-full shrink-0 sm:w-auto"
        >
          <ChevronLeftIcon className="size-5" />
          Back to Course Builder
        </Button>
      </div>

      <StudentPreviewView course={course} />
    </div>
  );
}
