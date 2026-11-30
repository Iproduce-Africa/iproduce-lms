"use client";

import { ChevronRightIcon } from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import { AiGenerateFieldControl } from "@/components/admin/course-builder/AiGenerateFieldControl";
import {
  CourseBuilderField,
  courseBuilderInputClassName,
  courseBuilderTextareaClassName,
} from "@/components/admin/course-builder/CourseBuilderField";
import { CourseBuilderStepper } from "@/components/admin/course-builder/CourseBuilderStepper";
import { CourseThumbnailUpload } from "@/components/admin/course-builder/CourseThumbnailUpload";
import { PaidPricingFields } from "@/components/admin/course-builder/PaidPricingFields";
import { PricingTypeField } from "@/components/admin/course-builder/PricingTypeField";
import { InfoCircleIcon } from "@/components/icons/admin";
import { Button } from "@/components/ui/Button";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import {
  emptyCourseBuilderPaidPricing,
  type CourseBuilderBasicInfo,
} from "@/lib/admin/course-builder";
import { courseCategories } from "@/lib/learner/catalog-data";
import type { CourseCategorySlug } from "@/lib/learner/catalog-data";
import { SocialPlatformIcon } from "@/components/icons/social";
import { socialPlatformLabels, socialPlatforms } from "@/lib/social-links";

const categoryOptions = [
  { value: "", label: "Select a category" },
  ...courseCategories.map((category) => ({
    value: category.slug,
    label: category.name,
  })),
];

interface BasicInformationStepProps {
  value: CourseBuilderBasicInfo;
  onChange: (value: CourseBuilderBasicInfo) => void;
  onCancel: () => void;
  onContinue: () => void;
}

export function BasicInformationStep({
  value,
  onChange,
  onCancel,
  onContinue,
}: BasicInformationStepProps) {
  function updateField<K extends keyof CourseBuilderBasicInfo>(
    field: K,
    fieldValue: CourseBuilderBasicInfo[K],
  ) {
    onChange({ ...value, [field]: fieldValue });
  }

  function handleThumbnailChange(file: File | null, previewUrl: string | null) {
    onChange({
      ...value,
      thumbnailFile: file,
      thumbnailPreview: previewUrl,
    });
  }

  function handlePricingChange(pricing: CourseBuilderBasicInfo["pricing"]) {
    if (pricing === "free") {
      onChange({
        ...value,
        pricing,
        ...emptyCourseBuilderPaidPricing,
      });
      return;
    }

    updateField("pricing", pricing);
  }

  const paidPricingFields =
    value.pricing === "paid" ? (
      <PaidPricingFields value={value} onChange={onChange} />
    ) : null;

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <CourseBuilderStepper currentStep={1} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <AdminCard className="p-4 sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-primary sm:mb-6">
            General Details
          </h2>
          <div className="flex flex-col gap-5">
            <CourseBuilderField label="Course Title">
              <input
                type="text"
                value={value.title}
                onChange={(event) => updateField("title", event.target.value)}
                placeholder="e.g. Advanced Principles of Data Science"
                className={`${courseBuilderInputClassName} h-12`}
              />
            </CourseBuilderField>

            <CourseBuilderField label="Description">
              <textarea
                value={value.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Provide a detailed overview of what students will learn..."
                className={courseBuilderTextareaClassName}
              />
              <AiGenerateFieldControl
                fieldHint="Course description (plain text)"
                existingContent={value.description}
                onApply={(description) => updateField("description", description)}
              />
            </CourseBuilderField>

            <div className="grid gap-5 sm:grid-cols-2">
              <CourseBuilderField label="Category">
                <DropdownSelect
                  value={value.categorySlug}
                  onChange={(slug) =>
                    updateField("categorySlug", slug as CourseCategorySlug | "")
                  }
                  options={categoryOptions}
                  ariaLabel="Course category"
                  size="compact"
                />
              </CourseBuilderField>

              <CourseBuilderField label="Pricing Type">
                <div className="md:hidden">
                  <PricingTypeField
                    value={value.pricing}
                    onChange={handlePricingChange}
                    variant="mobile"
                  />
                </div>
                <div className="hidden md:block">
                  <PricingTypeField
                    value={value.pricing}
                    onChange={handlePricingChange}
                    variant="desktop"
                  />
                </div>
              </CourseBuilderField>
            </div>

            {paidPricingFields}

            <div className="border-t border-card-border pt-5">
              <h3 className="mb-1 text-base font-semibold text-primary">
                About the Creator
              </h3>
              <p className="mb-4 text-xs text-on-surface-variant">
                Shown on the course page so learners can get to know you and
                connect. Social icons only appear for the links you provide.
              </p>
              <div className="flex flex-col gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <CourseBuilderField label="Creator Name">
                    <input
                      type="text"
                      value={value.instructorName}
                      onChange={(event) =>
                        updateField("instructorName", event.target.value)
                      }
                      placeholder="Defaults to your profile name"
                      className={`${courseBuilderInputClassName} h-12`}
                    />
                  </CourseBuilderField>
                  <CourseBuilderField label="Profession / Title">
                    <input
                      type="text"
                      value={value.instructorProfession}
                      onChange={(event) =>
                        updateField("instructorProfession", event.target.value)
                      }
                      placeholder="e.g. Agronomist & Farm Consultant"
                      className={`${courseBuilderInputClassName} h-12`}
                    />
                  </CourseBuilderField>
                </div>

                <CourseBuilderField label="Social Profiles">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {socialPlatforms.map((platform) => (
                      <div key={platform} className="relative">
                        <SocialPlatformIcon
                          platform={platform}
                          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-outline"
                        />
                        <input
                          type="url"
                          value={value.instructorSocials[platform] ?? ""}
                          onChange={(event) =>
                            updateField("instructorSocials", {
                              ...value.instructorSocials,
                              [platform]: event.target.value,
                            })
                          }
                          placeholder={`${socialPlatformLabels[platform]} URL`}
                          aria-label={`${socialPlatformLabels[platform]} profile URL`}
                          className={`${courseBuilderInputClassName} h-11 pl-10`}
                        />
                      </div>
                    ))}
                  </div>
                </CourseBuilderField>
              </div>
            </div>
          </div>
        </AdminCard>

        <AdminCard className="h-fit p-4 sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-primary sm:mb-6">
            Media
          </h2>
          <CourseBuilderField label="Course Thumbnail">
            <CourseThumbnailUpload
              previewUrl={value.thumbnailPreview}
              onChange={handleThumbnailChange}
              variant="desktop"
            />
          </CourseBuilderField>
          <div className="mt-4 flex gap-3 rounded-xl border border-[#ead9a1] bg-[#fff8e8] px-4 py-3">
            <InfoCircleIcon className="mt-0.5 size-5 shrink-0 text-tertiary" />
            <p className="text-sm leading-relaxed text-on-surface-variant">
              High-quality thumbnails increase student engagement by up to 40%.
              Ensure your image is clear and relevant.
            </p>
          </div>
        </AdminCard>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-card-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="secondary"
          onClick={onCancel}
          className="w-full sm:w-auto sm:min-w-[7.5rem]"
        >
          Cancel
        </Button>
        <Button onClick={onContinue} className="w-auto">
          Continue to Curriculum
          <ChevronRightIcon className="size-5" />
        </Button>
      </div>
    </div>
  );
}
