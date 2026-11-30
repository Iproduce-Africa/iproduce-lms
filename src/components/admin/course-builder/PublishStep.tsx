"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { InfoCircleIcon } from "@/components/icons/admin";
import { EyeIcon } from "@/components/icons";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  LockIcon,
  ProfileIcon,
  TrophyIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import { CourseBuilderStepper } from "@/components/admin/course-builder/CourseBuilderStepper";
import { CourseBuilderToggle } from "@/components/admin/course-builder/CourseBuilderToggle";
import { courseBuilderInputClassName } from "@/components/admin/course-builder/CourseBuilderField";
import { Button } from "@/components/ui/Button";
import { DatePickerField } from "@/components/ui/DatePickerField";
import type { CourseBuilderBasicInfo } from "@/lib/admin/course-builder";
import type { CourseBuilderCurriculum } from "@/lib/admin/course-curriculum";
import { buildCoursePreview } from "@/lib/admin/course-preview";
import type { CourseBuilderPublishSettings } from "@/lib/admin/course-publish";
import {
  formatMaxStudentsLabel,
  getPublishReadiness,
} from "@/lib/admin/course-publish";
import { useCourseWorkspace } from "@/lib/course-workspace-context";
import { getCourseSharePath } from "@/lib/course-workspace";
import { cn } from "@/lib/cn";
import { useShare } from "@/lib/use-share";

interface PublishStepProps {
  basicInfo: CourseBuilderBasicInfo;
  curriculum: CourseBuilderCurriculum;
  publishSettings: CourseBuilderPublishSettings;
  onPublishSettingsChange: (value: CourseBuilderPublishSettings) => void;
  onBack: () => void;
  onPublish: () => void;
  onSaveDraft: () => void;
  isSaving?: boolean;
  saveError?: string | null;
  /** True when editing an already-published course (save = update, not first publish). */
  isUpdate?: boolean;
  courseId?: string;
  adminDisabled?: boolean;
  adminDisabledReason?: string;
}

function PublishMiniCard({
  icon,
  label,
  description,
  toggleLabel,
  enabled,
  onChange,
}: {
  icon: ReactNode;
  label: string;
  description: string;
  toggleLabel: string;
  enabled: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <AdminCard className="flex h-full flex-col gap-4 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-[11px] font-bold tracking-[0.14em] text-outline uppercase">
          {label}
        </span>
      </div>
      <p className="text-sm leading-relaxed text-on-surface-variant">{description}</p>
      <CourseBuilderToggle
        enabled={enabled}
        onChange={onChange}
        label={toggleLabel}
        className="mt-auto border-0 bg-transparent px-0 py-0"
      />
    </AdminCard>
  );
}

function PublishSidebarPreview({
  preview,
  moduleCount,
}: {
  preview: ReturnType<typeof buildCoursePreview>;
  moduleCount: number;
}) {
  const descriptionSnippet = preview.descriptionParagraphs[0] ?? "";

  return (
    <AdminCard className="overflow-hidden">
      <div className="relative aspect-[16/9] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={preview.thumbnailUrl}
          alt={preview.title}
          className="size-full object-cover"
        />
      </div>
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold tracking-[0.12em] uppercase">
          <span className="rounded-full bg-secondary-container px-2.5 py-1 text-on-secondary-container">
            {preview.levelBadge}
          </span>
          <span className="text-on-surface-variant">
            • {moduleCount} Module{moduleCount === 1 ? "" : "s"}
          </span>
        </div>
        <h3 className="text-base font-bold text-on-surface">{preview.title}</h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-on-surface-variant">
          {descriptionSnippet}
        </p>
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container">
            <div className="h-full w-3/4 rounded-full bg-tertiary-container" />
          </div>
          <span className="text-[10px] font-bold tracking-[0.12em] text-outline uppercase">
            Preview mode
          </span>
        </div>
      </div>
    </AdminCard>
  );
}

export function PublishStep({
  basicInfo,
  curriculum,
  publishSettings,
  onPublishSettingsChange,
  onBack,
  onPublish,
  onSaveDraft,
  isSaving = false,
  saveError = null,
  isUpdate = false,
  courseId,
  adminDisabled = false,
  adminDisabledReason = "",
}: PublishStepProps) {
  const { coursesPath } = useCourseWorkspace();
  const { share, copied } = useShare();
  const preview = buildCoursePreview(basicInfo, curriculum);
  const readiness = getPublishReadiness(basicInfo, curriculum);
  const courseTitle = basicInfo.title.trim() || "Untitled course";
  const sharePath = courseId ? getCourseSharePath(courseId) : null;

  function updateSetting<K extends keyof CourseBuilderPublishSettings>(
    field: K,
    value: CourseBuilderPublishSettings[K],
  ) {
    onPublishSettingsChange({ ...publishSettings, [field]: value });
  }

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-sm text-on-surface-variant"
      >
        <Link href={coursesPath} className="font-medium hover:text-primary">
          Courses
        </Link>
        <span aria-hidden>&gt;</span>
        <span className="truncate">{courseTitle}</span>
        <span aria-hidden>&gt;</span>
        <span className="font-medium text-on-surface">Publish Settings</span>
      </nav>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-primary md:text-[1.75rem]">
          {isUpdate ? "Step 4: Finalize & Update" : "Step 4: Finalize & Publish"}
        </h1>
        <p className="text-sm text-on-surface-variant md:text-base">
          {isUpdate
            ? "Review visibility and enrollment settings, then save your changes to the live course."
            : "Configure visibility and enrollment settings before making your course live."}
        </p>
      </div>

      <CourseBuilderStepper currentStep={4} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          <AdminCard className="p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <EyeIcon className="size-5 text-secondary" />
              <h2 className="text-base font-semibold text-primary">
                Course Visibility
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              {adminDisabled && (
                <div className="flex flex-col gap-1 rounded-lg bg-error-container px-3 py-2 text-sm text-on-error-container">
                  <p>
                    This course is disabled by an administrator and cannot be
                    published until the lock is cleared.
                  </p>
                  {adminDisabledReason.trim() ? (
                    <p className="font-medium">
                      Reason: {adminDisabledReason.trim()}
                    </p>
                  ) : null}
                </div>
              )}
              <CourseBuilderToggle
                enabled={publishSettings.publicListing}
                onChange={(value) => {
                  updateSetting("publicListing", value);
                  if (!value) updateSetting("searchIndexing", false);
                }}
                label="Public Listing"
                description="Show this course in the public catalog. Turn off to share it only via a private URL."
              />
              {!publishSettings.publicListing && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-container-low px-3 py-2 text-sm text-on-surface-variant">
                  <p className="min-w-0">
                    {sharePath
                      ? `Private link: ${sharePath}`
                      : "After you publish, copy the private link from your course card and share it with the people this course is for."}
                  </p>
                  {sharePath ? (
                    <button
                      type="button"
                      className="shrink-0 text-sm font-medium text-primary hover:text-primary-container"
                      onClick={() => {
                        void share({
                          title: courseTitle,
                          url: `${window.location.origin}${sharePath}`,
                        });
                      }}
                    >
                      {copied ? "Copied" : "Copy link"}
                    </button>
                  ) : null}
                </div>
              )}
              <CourseBuilderToggle
                enabled={
                  publishSettings.publicListing && publishSettings.searchIndexing
                }
                disabled={!publishSettings.publicListing}
                onChange={(value) => updateSetting("searchIndexing", value)}
                label="Search Indexing"
                description={
                  publishSettings.publicListing
                    ? "Allow external search engines to discover this course page."
                    : "Private courses are never indexed by search engines."
                }
              />
              <CourseBuilderToggle
                enabled={publishSettings.showEnrolledStudentCount}
                onChange={(value) =>
                  updateSetting("showEnrolledStudentCount", value)
                }
                label="Enrolled Student Visibility"
                description="Show the number of enrolled students on the public course page. Turn off to hide counts such as “20 enrolled students”."
              />
            </div>
          </AdminCard>

          <div className="grid gap-4 sm:grid-cols-2">
            <PublishMiniCard
              icon={<ProfileIcon className="size-4 text-secondary" />}
              label="Enrollment"
              description="Toggle to open or close enrollment for new students immediately upon publishing."
              toggleLabel="Allow Enrollment"
              enabled={publishSettings.allowEnrollment}
              onChange={(value) => updateSetting("allowEnrollment", value)}
            />
            <PublishMiniCard
              icon={<TrophyIcon className="size-4 text-tertiary-container" />}
              label="Certification"
              description="Enable automatic certificate generation upon 100% course completion and quiz passing."
              toggleLabel="Issue Certificate"
              enabled={publishSettings.issueCertificate}
              onChange={(value) => updateSetting("issueCertificate", value)}
            />
            <PublishMiniCard
              icon={<LockIcon className="size-4 text-secondary" />}
              label="Learning Flow"
              description="Lock upcoming lessons until the previous one is completed. Turn off to let learners take lessons in any order."
              toggleLabel="Sequential Progression"
              enabled={publishSettings.sequentialProgression}
              onChange={(value) => updateSetting("sequentialProgression", value)}
            />
          </div>

          <AdminCard className="p-4 sm:p-5">
            <h2 className="mb-4 text-base font-semibold text-primary">
              Advanced Logistics
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <DatePickerField
                label="Publish Date"
                value={publishSettings.publishDate}
                onChange={(value) => updateSetting("publishDate", value)}
              />
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-on-surface-variant">
                  Maximum Students
                </span>
                <div className="relative">
                  <UsersIcon className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-outline" />
                  <input
                    type="number"
                    min={0}
                    value={publishSettings.maxStudents}
                    onChange={(event) =>
                      updateSetting("maxStudents", event.target.value)
                    }
                    placeholder="No limit (0)"
                    className={`${courseBuilderInputClassName} h-12 pl-11`}
                  />
                </div>
                <span className="text-xs text-on-surface-variant">
                  {formatMaxStudentsLabel(publishSettings.maxStudents)}
                </span>
              </label>
            </div>
          </AdminCard>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <PublishSidebarPreview
            preview={preview}
            moduleCount={preview.moduleCount}
          />

          <AdminCard className="flex flex-col gap-4 p-4 sm:p-5">
            <div className="flex flex-col gap-3">
              <Button
                onClick={onPublish}
                disabled={!readiness.isReady || isSaving || adminDisabled}
                className={cn(
                  "w-full",
                  readiness.isReady &&
                  "bg-secondary text-on-secondary hover:brightness-95 active:brightness-90",
                )}
              >
                {isSaving
                  ? isUpdate
                    ? "Updating…"
                    : "Publishing…"
                  : isUpdate
                    ? "Update Course"
                    : "Publish Course"}
                <ChevronRightIcon className="size-5" />
              </Button>
              <Button
                variant="outline"
                onClick={onSaveDraft}
                disabled={isSaving}
                className="w-full"
              >
                Save as Draft
              </Button>
              {saveError && (
                <p className="text-sm text-error" role="alert">
                  {saveError}
                </p>
              )}
            </div>
            <p className="text-center text-xs italic text-on-surface-variant sm:text-left">
              Last auto-saved 2 minutes ago
            </p>
          </AdminCard>

          <div
            className={cn(
              "rounded-2xl border p-4 sm:p-5",
              readiness.isReady
                ? "border-secondary/25 bg-secondary-container/20"
                : "border-outline-variant/60 bg-surface-container-low",
            )}
          >
            <div className="flex items-start gap-3">
              <InfoCircleIcon
                className={cn(
                  "size-5 shrink-0",
                  readiness.isReady ? "text-secondary" : "text-outline",
                )}
              />
              <div className="flex flex-col gap-1">
                <p
                  className={cn(
                    "text-sm font-semibold",
                    readiness.isReady ? "text-primary" : "text-on-surface",
                  )}
                >
                  {readiness.isReady ? "Ready to Launch" : "Almost Ready"}
                </p>
                <p className="text-xs leading-relaxed text-on-surface-variant">
                  {readiness.message}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="border-t border-card-border pt-5">
        <Button variant="secondary" onClick={onBack} className="w-full sm:w-auto">
          <ChevronLeftIcon className="size-5" />
          Back
        </Button>
      </div>
    </div>
  );
}
