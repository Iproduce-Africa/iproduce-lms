import Link from "next/link";
import Image from "next/image";
import { PlayIcon } from "@/components/icons/learner";
import { ProgressBar } from "@/components/learner/LearnerCard";
import type { DashboardEnrolledCourse } from "@/lib/learner/server/dashboard-server";
import { cardInteractiveClass, cardMediaZoomClass } from "@/lib/motion";
import { cn } from "@/lib/cn";

export function MobileActiveCourse({
  course,
}: {
  course: DashboardEnrolledCourse | null;
}) {
  if (!course) return null;

  const resumeHref = course.nextLessonId
    ? `/learner/courses/${course.id}/learn?lesson=${course.nextLessonId}`
    : `/learner/courses/${course.id}/learn`;

  return (
    <div
      className={cn(
        "group relative min-h-[200px] overflow-hidden rounded-2xl shadow-card",
        cardInteractiveClass,
      )}
    >
      <Image
        src={course.image}
        alt={course.title}
        fill
        sizes="(max-width: 1024px) calc(100vw - 2rem), 480px"
        className={cn("object-cover", cardMediaZoomClass)}
        priority
        loading="eager"
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-primary/85" />
      <div className="relative p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <span className="rounded-full bg-secondary-container px-3 py-1 text-[10px] font-bold tracking-wide text-primary uppercase">
            {course.progress > 0 ? "In Progress" : "Just Enrolled"}
          </span>
          <span className="text-sm font-semibold text-tertiary-fixed">
            {course.progress}% Complete
          </span>
        </div>
        <h2 className="mb-2 text-lg font-bold text-on-primary">
          {course.title}
        </h2>
        {course.nextModule && (
          <p className="mb-4 text-sm leading-relaxed text-on-primary-container/90">
            Next up: {course.nextModule}
            {course.nextLessonTitle ? ` — ${course.nextLessonTitle}` : ""}
          </p>
        )}
        <ProgressBar
          value={course.progress}
          variant="gold"
          className="mb-5 bg-primary-container"
        />
        <Link
          href={resumeHref}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-transparent bg-secondary-container px-5 text-base font-semibold text-primary transition-colors hover:bg-secondary-container/90"
        >
          <PlayIcon className="size-5 text-primary" />
          {course.progress > 0 ? "Continue Lesson" : "Start Course"}
        </Link>
      </div>
    </div>
  );
}
