import Link from "next/link";
import { CourseImage } from "@/components/learner/CourseImage";
import { LearnerCard, ProgressBar } from "@/components/learner/LearnerCard";
import type { DashboardEnrolledCourse } from "@/lib/learner/server/dashboard-server";
import { cardMediaZoomClass } from "@/lib/motion";
import { cn } from "@/lib/cn";

interface EnrolledCoursesProps {
  courses: DashboardEnrolledCourse[];
  showViewAll?: boolean;
  variant?: "dashboard" | "page";
}

export function EnrolledCourses({
  courses,
  showViewAll = true,
  variant = "dashboard",
}: EnrolledCoursesProps) {
  if (courses.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-primary">Enrolled Courses</h2>
        {showViewAll && (
          <Link
            href="/learner/my-courses"
            className="text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
          >
            View all →
          </Link>
        )}
      </div>

      <div
        className={cn(
          "grid gap-4",
          variant === "page" ? "lg:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        {courses.map((course, index) => (
          <Link
            key={course.id}
            href={`/learner/courses/${course.id}/learn`}
            className="group block"
          >
            <LearnerCard interactive className="overflow-hidden">
            <div className="relative">
              <CourseImage
                src={course.image}
                alt={course.title}
                className="h-36"
                imageClassName={cardMediaZoomClass}
                priority={index === 0}
              />
              <span className="absolute top-3 left-3 z-10 rounded-md bg-surface-container-lowest/90 px-2 py-1 text-xs font-semibold text-on-surface">
                {course.lessons} {course.lessons === 1 ? "Lesson" : "Lessons"}
              </span>
            </div>
            <div className="flex flex-col gap-3 p-4">
              <h3 className="font-semibold text-on-surface">{course.title}</h3>
              <ProgressBar value={course.progress} variant="lime" />
              <p className="text-xs text-on-surface-variant">
                Status: {course.status} | {course.progress}%
              </p>
            </div>
          </LearnerCard>
          </Link>
        ))}
      </div>
    </section>
  );
}
