import { QuizIcon } from "@/components/icons/admin";
import { AdminCard } from "@/components/admin/AdminCard";
import {
  CertificatesIcon,
  CircleCheckIcon,
  DownloadIcon,
} from "@/components/icons/learner";
import { SocialLinksRow } from "@/components/ui/SocialLinksRow";
import type {
  CoursePreviewData,
  CoursePreviewFeature,
  CoursePreviewInstructor,
} from "@/lib/admin/course-preview";
import { cn } from "@/lib/cn";

function PreviewFeatureIcon({ icon }: { icon: CoursePreviewFeature["icon"] }) {
  switch (icon) {
    case "certificate":
      return <CircleCheckIcon className="size-5 shrink-0 text-secondary" />;
    case "lifetime":
      return <DownloadIcon className="size-5 shrink-0 text-secondary" />;
    case "quiz":
      return <QuizIcon className="size-5 shrink-0 text-secondary" />;
  }
}

export function PreviewCourseSummaryCard({
  preview,
  className,
}: {
  preview: CoursePreviewData;
  className?: string;
}) {
  return (
    <AdminCard className={cn("overflow-hidden", className)}>
      <div className="relative aspect-[16/10] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={preview.thumbnailUrl}
          alt={preview.title}
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/55 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-tertiary-container px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-on-tertiary-container uppercase">
            {preview.levelBadge}
          </span>
          <span className="rounded-full bg-inverse-surface/70 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-inverse-on-surface uppercase backdrop-blur-sm">
            {preview.totalHoursLabel}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 border-b border-card-border pb-4">
          <span className="text-sm font-medium text-on-surface-variant">
            Price &amp; Enrollment
          </span>
          <span
            className={cn(
              "text-lg font-bold",
              preview.pricingType === "free" ? "text-secondary" : "text-primary",
            )}
          >
            {preview.priceLabel}
          </span>
        </div>

        <ul className="flex flex-col gap-3">
          {preview.features.map((feature) => (
            <li key={feature.id} className="flex items-start gap-3">
              <PreviewFeatureIcon icon={feature.icon} />
              <span className="text-sm leading-snug text-on-surface">
                {feature.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </AdminCard>
  );
}

export function PreviewInstructorCard({
  instructor,
  className,
}: {
  instructor: CoursePreviewInstructor;
  className?: string;
}) {
  return (
    <AdminCard className={cn("p-4 sm:p-5", className)}>
      <div className="flex items-center gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-on-primary-container">
          {instructor.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-on-surface">
            {instructor.name}
          </p>
          <p className="truncate text-xs text-on-surface-variant">
            {instructor.profession}
          </p>
        </div>
        <CertificatesIcon className="hidden size-5 shrink-0 text-outline sm:block" />
      </div>
      <SocialLinksRow links={instructor.socials} className="mt-3" />
    </AdminCard>
  );
}
