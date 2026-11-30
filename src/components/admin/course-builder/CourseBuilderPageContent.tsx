"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BasicInformationStep } from "@/components/admin/course-builder/BasicInformationStep";
import { PreviewStep } from "@/components/admin/course-builder/PreviewStep";
import { PublishStep } from "@/components/admin/course-builder/PublishStep";
import { CurriculumStep } from "@/components/admin/course-builder/CurriculumStep";
import {
  initialCourseBuilderBasicInfo,
  type CourseBuilderBasicInfo,
  type CourseBuilderStepId,
} from "@/lib/admin/course-builder";
import {
  clearCourseBuilderDraft,
  createCourseBuilderDraft,
  loadCourseBuilderDraft,
  saveCourseBuilderDraft,
  type CourseBuilderInitialState,
} from "@/lib/admin/course-builder-draft";
import {
  initialCourseBuilderCurriculum,
  type CourseBuilderCurriculum,
} from "@/lib/admin/course-curriculum";
import {
  initialCourseBuilderPublishSettings,
  type CourseBuilderPublishSettings,
} from "@/lib/admin/course-publish";
import { saveCourseToSupabase } from "@/lib/admin/course-save";
import { useCourseWorkspace } from "@/lib/course-workspace-context";
import type { CourseStatus } from "@/lib/supabase/database.types";

function parseStepParam(value: string | null): CourseBuilderStepId | null {
  if (value === "1" || value === "2" || value === "3" || value === "4") {
    return Number(value) as CourseBuilderStepId;
  }
  return null;
}

function resolveInitialStep(
  searchStep: string | null,
  draftStep: CourseBuilderStepId | undefined,
): CourseBuilderStepId {
  return parseStepParam(searchStep) ?? draftStep ?? 1;
}

export function CourseBuilderPageContent({
  initialState,
  courseId,
  initialStatus,
  adminDisabled = false,
  adminDisabledReason = "",
}: {
  /** Prefilled state when editing an existing course. */
  initialState?: CourseBuilderInitialState;
  /** When set, saving updates this course instead of creating a new one. */
  courseId?: string;
  /** The stored status of the course being edited. */
  initialStatus?: CourseStatus;
  /** Staff lock — creator cannot republish until staff clears it. */
  adminDisabled?: boolean;
  /** Why staff disabled the course; shown to the author. */
  adminDisabledReason?: string;
}) {
  const router = useRouter();
  const { coursesPath } = useCourseWorkspace();
  const searchParams = useSearchParams();
  const [hydratedDraft] = useState(() => loadCourseBuilderDraft(courseId));

  const [step, setStep] = useState<CourseBuilderStepId>(() =>
    resolveInitialStep(searchParams.get("step"), hydratedDraft?.step),
  );
  const [basicInfo, setBasicInfo] = useState<CourseBuilderBasicInfo>(
    () =>
      hydratedDraft?.basicInfo ??
      initialState?.basicInfo ??
      initialCourseBuilderBasicInfo,
  );
  const [curriculum, setCurriculum] = useState<CourseBuilderCurriculum>(
    () =>
      hydratedDraft?.curriculum ??
      initialState?.curriculum ??
      initialCourseBuilderCurriculum,
  );
  const [publishSettings, setPublishSettings] =
    useState<CourseBuilderPublishSettings>(
      () =>
        hydratedDraft?.publishSettings ??
        initialState?.publishSettings ??
        initialCourseBuilderPublishSettings,
    );
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Sync the step with the URL (state adjusted during render, not an effect).
  const stepParam = searchParams.get("step");
  const [prevStepParam, setPrevStepParam] = useState(stepParam);
  if (stepParam !== prevStepParam) {
    setPrevStepParam(stepParam);
    const stepFromUrl = parseStepParam(stepParam);
    if (stepFromUrl) {
      setStep(stepFromUrl);
    }
  }

  // Keep form + step in sessionStorage so refresh resumes the same place.
  useEffect(() => {
    saveCourseBuilderDraft(
      createCourseBuilderDraft(
        basicInfo,
        curriculum,
        publishSettings,
        step,
        courseId,
      ),
    );
  }, [basicInfo, curriculum, publishSettings, step, courseId]);

  // Mirror the active step into the URL without a router round-trip / RSC fetch.
  useEffect(() => {
    const current = searchParams.get("step");
    if (current === String(step)) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("step", String(step));
    window.history.replaceState(null, "", `?${params.toString()}`);
  }, [step, searchParams]);

  function goToStep(next: CourseBuilderStepId) {
    setStep(next);
  }

  function handleCancel() {
    router.push(coursesPath);
  }

  async function handleSave(status: CourseStatus) {
    if (isSaving) return;
    if (adminDisabled && status === "published") {
      setSaveError(
        "This course is disabled by an administrator and cannot be published.",
      );
      return;
    }
    setIsSaving(true);
    setSaveError(null);

    const result = await saveCourseToSupabase({
      basicInfo,
      curriculum,
      publishSettings,
      status,
      courseId,
    });

    if (!result.ok) {
      setSaveError(result.error);
      setIsSaving(false);
      return;
    }

    clearCourseBuilderDraft();
    router.push(coursesPath);
  }

  function handlePreviewAsStudent(returnStep: CourseBuilderStepId = 2) {
    saveCourseBuilderDraft(
      createCourseBuilderDraft(
        basicInfo,
        curriculum,
        publishSettings,
        returnStep,
        courseId,
      ),
    );
    const params = new URLSearchParams({ returnStep: String(returnStep) });
    // Carry the course id so "Back to editing" returns to the edit URL
    // instead of dropping the author on an empty new-course builder.
    if (courseId) params.set("courseId", courseId);
    router.push(`${coursesPath}/new/student-preview?${params.toString()}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 pb-8 lg:gap-8 lg:p-6">
      {step === 1 && (
        <BasicInformationStep
          value={basicInfo}
          onChange={setBasicInfo}
          onCancel={handleCancel}
          onContinue={() => goToStep(2)}
        />
      )}

      {step === 2 && (
        <CurriculumStep
          value={curriculum}
          onChange={setCurriculum}
          isNewCourse={!courseId}
          courseTitle={basicInfo.title}
          courseDescription={basicInfo.description}
          onBack={() => goToStep(1)}
          onContinue={() => goToStep(3)}
          onPreviewAsStudent={() => handlePreviewAsStudent(2)}
        />
      )}

      {step === 3 && (
        <PreviewStep
          basicInfo={basicInfo}
          curriculum={curriculum}
          onBack={() => goToStep(2)}
          onContinue={() => goToStep(4)}
          onSaveDraft={() => void handleSave("draft")}
        />
      )}

      {step === 4 && (
        <PublishStep
          basicInfo={basicInfo}
          curriculum={curriculum}
          publishSettings={publishSettings}
          onPublishSettingsChange={setPublishSettings}
          onBack={() => goToStep(3)}
          onPublish={() => void handleSave("published")}
          onSaveDraft={() => void handleSave("draft")}
          isSaving={isSaving}
          saveError={saveError}
          isUpdate={initialStatus === "published"}
          courseId={courseId}
          adminDisabled={adminDisabled}
          adminDisabledReason={adminDisabledReason}
        />
      )}
    </div>
  );
}
