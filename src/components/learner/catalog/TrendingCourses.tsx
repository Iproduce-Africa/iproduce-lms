"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ClockIcon,
  StarIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { CourseActionButtons } from "@/components/learner/catalog/CourseActionButtons";
import { CourseImage } from "@/components/learner/CourseImage";
import { EnrollCourseModal } from "@/components/learner/EnrollCourseModal";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth/auth-context";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import {
  getTrendingCourses,
  type CatalogCategory,
  type CatalogCourse,
} from "@/lib/learner/catalog-data";
import { cardMediaZoomClass } from "@/lib/motion";
import { cn } from "@/lib/cn";

interface TrendingCourseCardProps {
  course: CatalogCourse;
  variant?: "desktop" | "mobile";
  rank?: number;
  /** Above-the-fold cards should load eagerly for LCP. */
  priority?: boolean;
}

export function TrendingCourseCard({
  course,
  variant = "desktop",
  rank,
  priority = false,
}: TrendingCourseCardProps) {
  const isMobile = variant === "mobile";
  const router = useRouter();
  const { user } = useAuth();
  const { isEnrolled, markCourseStarted } = useLearnerLibrary();
  const [enrollOpen, setEnrollOpen] = useState(false);
  const isFree = course.free === true;
  const enrolled = isFree && isEnrolled(course.id);

  const handleActionClick = () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (!isFree) {
      router.push(`/learner/checkout?course=${course.id}`);
      return;
    }
    if (enrolled) {
      markCourseStarted(course.id);
      router.push(`/learner/courses/${course.id}/learn`);
      return;
    }
    setEnrollOpen(true);
  };

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group block h-full"
    >
      <LearnerCard interactive className="flex h-full flex-col overflow-hidden">
        <div className="relative">
          <CourseImage
            src={course.image}
            alt={course.title}
            className={isMobile ? "h-40" : "h-44"}
            imageClassName={cardMediaZoomClass}
            priority={priority}
          />
          <span
            className={cn(
              "absolute top-3 left-3 rounded-md px-2 py-1 text-[10px] font-bold tracking-wide uppercase",
              course.categoryColor,
            )}
          >
            {course.category}
          </span>
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            {typeof rank === "number" && (
              <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-on-primary shadow-card">
                #{rank}
              </span>
            )}
            {isMobile && (
              <span className="flex items-center gap-1 rounded-full bg-surface-container-lowest/95 px-2 py-1 text-xs font-semibold text-on-surface">
                <StarIcon className="size-3.5 text-tertiary-container" />
                {course.rating > 0 ? course.rating : "New"}
              </span>
            )}
          </div>
          {!isMobile && (
            <CourseActionButtons courseId={course.id} className="absolute right-3 bottom-3" />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-3 p-4">
          {!isMobile && (
            <div className="flex items-center gap-1">
              {course.rating > 0 ? (
                <>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarIcon
                      key={i}
                      className={cn(
                        "size-3.5",
                        i < Math.round(course.rating)
                          ? "text-tertiary-container"
                          : "text-outline-variant",
                      )}
                    />
                  ))}
                </>
              ) : (
                <span className="text-xs font-medium text-on-surface-variant">
                  New course — no ratings yet
                </span>
              )}
            </div>
          )}
          <p
            className={cn(
              "text-[10px] font-bold tracking-wide uppercase",
              isMobile ? "text-secondary" : "sr-only",
            )}
          >
            {course.category}
          </p>
          <h3 className="font-semibold text-on-surface">{course.title}</h3>
          <div
            className={cn(
              "mt-auto flex items-center justify-between gap-4",
              isMobile && "border-t border-card-border pt-3",
            )}
          >
            <div className="flex flex-col gap-1 text-xs text-on-surface-variant">
              <span className="flex items-center gap-1">
                <ClockIcon className="size-3.5" />
                {course.duration}
              </span>
              {course.students && (
                <span className="flex items-center gap-1">
                  <UsersIcon className="size-3.5" />
                  {course.students} {isMobile ? "" : "students"}
                </span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-lg font-bold text-secondary">
                {course.price}
              </span>
              {isMobile && <CourseActionButtons courseId={course.id} size="sm" />}
            </div>
          </div>
          <Button
            fullWidth
            className="min-h-10 text-sm"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              handleActionClick();
            }}
          >
            {!isFree ? "Buy Now" : enrolled ? "Continue Learning" : "Enroll Now"}
          </Button>
        </div>
      </LearnerCard>
      <EnrollCourseModal
        courseId={course.id}
        courseTitle={course.title}
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
      />
    </Link>
  );
}

interface TrendingCoursesProps {
  variant?: "desktop" | "mobile";
  category?: CatalogCategory;
}

export function TrendingCourses({
  variant = "desktop",
  category = "All Courses",
}: TrendingCoursesProps) {
  const isMobile = variant === "mobile";
  const { catalog } = useLearnerLibrary();
  const courses = getTrendingCourses(catalog, category);

  if (courses.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-primary">
            Trending Courses
          </h2>
          {!isMobile && (
            <p className="text-sm text-on-surface-variant">
              Our most popular learning paths this month.
            </p>
          )}
        </div>
        <Link
          href="/courses/trending"
          className="shrink-0 text-sm font-medium text-on-surface-variant hover:text-primary"
        >
          {isMobile ? "View All" : "View All Trending →"}
        </Link>
      </div>
      <div
        className={cn(
          isMobile
            ? "grid grid-cols-1 gap-4 md:grid-cols-2"
            : "grid gap-4 md:grid-cols-2 xl:grid-cols-3",
        )}
      >
        {courses.map((course, index) => (
          <TrendingCourseCard
            key={course.id}
            course={course}
            variant={variant}
            priority={index === 0}
          />
        ))}
      </div>
    </section>
  );
}
