import Link from "next/link";
import { CourseImage } from "@/components/learner/CourseImage";
import { LearnerCard, ProgressBar } from "@/components/learner/LearnerCard";
import type { DashboardEnrolledCourse } from "@/lib/learner/server/dashboard-server";
import { cardMediaZoomClass } from "@/lib/motion";

export function MyCoursesPageContent({
  courses,
}: {
  courses: DashboardEnrolledCourse[];
}) {
  if (courses.length === 0) {
    return (
      <LearnerCard className="flex flex-col items-center gap-4 px-6 py-12 text-center">
        <p className="text-lg font-semibold text-on-surface">
          No enrolled courses yet
        </p>
        <p className="max-w-sm text-sm text-on-surface-variant">
          Browse the catalog and enroll in a course to start learning.
        </p>
        <Link
          href="/learner/courses"
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container"
        >
          Browse Courses
        </Link>
      </LearnerCard>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => {
          const learnHref = course.nextLessonId
            ? `/learner/courses/${course.id}/learn?lesson=${course.nextLessonId}`
            : `/learner/courses/${course.id}/learn`;
          const started = course.progress > 0;

          return (
            <Link key={course.id} href={learnHref} className="group block h-full">
              <LearnerCard
                interactive
                className="flex h-full flex-col overflow-hidden"
              >
                <div className="relative">
                  <CourseImage
                    src={course.image}
                    alt={course.title}
                    className="h-36"
                    imageClassName={cardMediaZoomClass}
                  />
                  <span className="absolute top-3 left-3 z-10 rounded-md bg-surface-container-lowest/90 px-2 py-1 text-xs font-semibold text-on-surface">
                    {course.lessons} {course.lessons === 1 ? "Lesson" : "Lessons"}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <h3 className="font-semibold text-on-surface">
                    {course.title}
                  </h3>
                  <div className="mt-auto flex flex-col gap-3">
                    <ProgressBar value={course.progress} variant="lime" />
                    <p className="text-xs text-on-surface-variant">
                      {course.status === "Completed"
                        ? "Completed | 100%"
                        : started
                          ? `In Progress | ${course.progress}%`
                          : "Not Started"}
                    </p>
                    <span className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition-colors group-hover:bg-primary-container">
                      {course.status === "Completed"
                        ? "Review Course"
                        : started
                          ? "Continue Learning"
                          : "Start Learning"}
                    </span>
                  </div>
                </div>
              </LearnerCard>
            </Link>
          );
        })}
      </div>

      <Link
        href="/learner/courses"
        className="text-center text-sm font-semibold text-primary lg:text-left"
      >
        Browse Course Catalog →
      </Link>
    </div>
  );
}
