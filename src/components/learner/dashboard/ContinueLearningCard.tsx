import Link from "next/link";
import { PlayIcon } from "@/components/icons/learner";
import { CourseImage } from "@/components/learner/CourseImage";
import { LearnerCard, ProgressBar } from "@/components/learner/LearnerCard";
import type { DashboardEnrolledCourse } from "@/lib/learner/server/dashboard-server";
import { cardMediaZoomClass } from "@/lib/motion";

export function ContinueLearningCard({
  course,
}: {
  course: DashboardEnrolledCourse | null;
}) {
  if (!course) {
    return (
      <LearnerCard className="flex flex-col items-start gap-4 p-6 md:p-8">
        <span className="w-fit rounded-md bg-tertiary-fixed px-2.5 py-1 text-[10px] font-bold tracking-wider text-tertiary uppercase">
          Get Started
        </span>
        <h2 className="text-xl font-semibold text-primary md:text-2xl">
          Find your first course
        </h2>
        <p className="text-sm text-on-surface-variant">
          Browse the catalog and enroll to start building your skills.
        </p>
        <Link
          href="/learner/courses"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container"
        >
          Browse Courses
        </Link>
      </LearnerCard>
    );
  }

  const resumeHref = course.nextLessonId
    ? `/learner/courses/${course.id}/learn?lesson=${course.nextLessonId}`
    : `/learner/courses/${course.id}/learn`;

  return (
    <LearnerCard interactive className="group overflow-hidden">
      <div className="grid gap-6 p-6 md:grid-cols-2 md:items-center md:p-8">
        <div className="flex flex-col gap-4">
          <span className="w-fit rounded-md bg-tertiary-fixed px-2.5 py-1 text-[10px] font-bold tracking-wider text-tertiary uppercase">
            Continue Learning
          </span>
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold text-primary md:text-2xl">
              {course.title}
            </h2>
            {course.nextModule && (
              <p className="text-sm text-on-surface-variant">
                Next up: {course.nextModule}
                {course.nextLessonTitle ? ` — ${course.nextLessonTitle}` : ""}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-on-surface">Course Progress</span>
              <span className="font-semibold text-tertiary">
                {course.progress}%
              </span>
            </div>
            <ProgressBar value={course.progress} variant="gold" />
          </div>
          <Link
            href={resumeHref}
            className="inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container"
          >
            <PlayIcon className="size-5" />
            {course.progress > 0 ? "Resume Lesson" : "Start Course"}
          </Link>
        </div>

        <CourseImage
          src={course.image}
          alt={course.title}
          className="hidden min-h-[220px] rounded-2xl md:block"
          imageClassName={cardMediaZoomClass}
          priority
        />
      </div>
    </LearnerCard>
  );
}
