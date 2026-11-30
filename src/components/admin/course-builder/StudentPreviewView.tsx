import { CourseImage } from "@/components/learner/CourseImage";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { StudentCourseCurriculum } from "@/components/admin/course-builder/StudentCourseCurriculum";
import { StudentPreviewEnrollCard } from "@/components/admin/course-builder/StudentPreviewEnrollCard";
import {
  CertificatesIcon,
  ClockIcon,
  StarIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { SocialLinksRow } from "@/components/ui/SocialLinksRow";
import type { StudentPreviewCourse } from "@/lib/admin/course-builder-to-student-preview";
import { cn } from "@/lib/cn";

interface StudentPreviewViewProps {
  course: StudentPreviewCourse;
}

export function StudentPreviewView({ course }: StudentPreviewViewProps) {
  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-3 lg:gap-8">
      <div className="flex flex-col gap-6 lg:col-span-2">
        <div className="relative overflow-hidden rounded-2xl">
          <CourseImage
            src={course.image}
            alt={course.title}
            className="h-56 sm:h-72 lg:h-80"
            priority
          />
          {course.badge && (
            <span className="absolute bottom-4 left-4 rounded-md bg-secondary-container px-3 py-1 text-xs font-bold text-on-secondary-container">
              {course.badge}
            </span>
          )}
        </div>

        <h1 className="text-2xl font-bold text-primary sm:text-3xl lg:text-4xl">
          {course.title}
        </h1>

        <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-xl bg-surface-container-low px-4 py-3 sm:px-5 sm:py-4">
          <span className="flex items-center gap-2 text-sm text-on-surface-variant">
            <StarIcon className="size-4 text-tertiary-container" />
            {course.rating} ({course.reviews})
          </span>
          {course.showLearnerCount && (
            <span className="flex items-center gap-2 text-sm text-on-surface-variant">
              <UsersIcon className="size-4" />
              {course.learners} Learners
            </span>
          )}
          <span className="flex items-center gap-2 text-sm text-on-surface-variant">
            <ClockIcon className="size-4" />
            {course.totalContent} Total Content
          </span>
          {course.certificateIncluded && (
            <span className="flex items-center gap-2 text-sm text-on-surface-variant">
              <CertificatesIcon className="size-4" />
              Certificate included
            </span>
          )}
        </div>

        <LearnerCard className="p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-primary">
            Course Description
          </h2>
          <div className="flex flex-col gap-4 text-sm leading-relaxed text-on-surface-variant sm:text-base">
            {course.description.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </LearnerCard>

        <StudentCourseCurriculum course={course} />

        <div className="lg:hidden">
          <StudentPreviewEnrollCard course={course} />
          <InstructorSpotlight instructor={course.instructor} className="mt-6" />
        </div>
      </div>

      <div className="hidden flex-col gap-6 lg:flex">
        <StudentPreviewEnrollCard course={course} />
        <InstructorSpotlight instructor={course.instructor} />
      </div>
    </div>
  );
}

function InstructorSpotlight({
  instructor,
  className,
}: {
  instructor: StudentPreviewCourse["instructor"];
  className?: string;
}) {
  return (
    <LearnerCard className={cn("p-5 sm:p-6", className)}>
      <h2 className="mb-4 text-lg font-semibold text-primary">
        Instructor Spotlight
      </h2>
      <div className="flex items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-on-primary-container">
          {instructor.initials}
        </div>
        <div>
          <p className="font-semibold text-on-surface">{instructor.name}</p>
          <p className="text-sm text-on-surface-variant">{instructor.title}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-on-surface-variant">
        {instructor.bio}
      </p>
      <SocialLinksRow links={instructor.socials} className="mt-4" />
    </LearnerCard>
  );
}
