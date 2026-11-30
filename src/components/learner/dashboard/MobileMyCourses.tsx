import Link from "next/link";
import Image from "next/image";
import { ChevronRightIcon } from "@/components/icons/learner";
import { LearnerCard, ProgressBar } from "@/components/learner/LearnerCard";
import type { DashboardEnrolledCourse } from "@/lib/learner/server/dashboard-server";
import { cn } from "@/lib/cn";

function courseBadge(course: DashboardEnrolledCourse): {
  label: string;
  color: string;
} {
  switch (course.status) {
    case "Completed":
      return { label: "Completed", color: "text-secondary" };
    case "In Progress":
      return { label: "In Progress", color: "text-tertiary" };
    default:
      return { label: "New", color: "text-outline" };
  }
}

export function MobileMyCourses({
  courses,
}: {
  courses: DashboardEnrolledCourse[];
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-on-surface">My Courses</h2>
        <Link
          href="/learner/courses"
          className="text-xs font-medium text-outline"
        >
          Browse Catalog
        </Link>
      </div>

      {courses.length === 0 ? (
        <LearnerCard className="p-4">
          <p className="text-sm text-on-surface-variant">
            You haven&apos;t enrolled in any courses yet.
          </p>
        </LearnerCard>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {courses.map((course) => {
            const badge = courseBadge(course);
            return (
              <Link key={course.id} href={`/learner/courses/${course.id}/learn`}>
                <LearnerCard
                  interactive
                  className={cn(
                    "flex items-center gap-3 p-3",
                    "md:flex-col md:items-stretch md:overflow-hidden md:p-0",
                  )}
                >
                  <div
                    className={cn(
                      "relative size-14 shrink-0 overflow-hidden rounded-xl",
                      "md:h-32 md:w-full md:rounded-none",
                    )}
                  >
                    <Image
                      src={course.image}
                      alt={course.title}
                      fill
                      sizes="(max-width: 768px) 56px, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 md:p-4">
                    <p className={cn("text-[10px] font-semibold", badge.color)}>
                      {badge.label}
                    </p>
                    <p
                      className={cn(
                        "truncate text-sm font-semibold text-on-surface",
                        "md:whitespace-normal md:line-clamp-2",
                      )}
                    >
                      {course.title}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <ProgressBar
                        value={course.progress}
                        variant="lime"
                        className="h-1.5 flex-1"
                      />
                      <span className="text-[10px] font-medium text-outline">
                        {course.progress}%
                      </span>
                    </div>
                  </div>
                  <ChevronRightIcon
                    className={cn("size-5 shrink-0 text-outline", "md:hidden")}
                  />
                </LearnerCard>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
