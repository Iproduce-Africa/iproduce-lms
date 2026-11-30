"use client";

import Link from "next/link";
import { TrendingCourseCard } from "@/components/learner/catalog/TrendingCourses";
import {
  getRecentCourses,
  type CatalogCategory,
} from "@/lib/learner/catalog-data";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import { cn } from "@/lib/cn";

interface RecentCoursesProps {
  variant?: "desktop" | "mobile";
  category?: CatalogCategory;
}

export function RecentCourses({
  variant = "desktop",
  category = "All Courses",
}: RecentCoursesProps) {
  const isMobile = variant === "mobile";
  const { catalog } = useLearnerLibrary();
  const courses = getRecentCourses(catalog, category);

  if (courses.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-primary">
            Recently Added
          </h2>
          {!isMobile && (
            <p className="text-sm text-on-surface-variant">
              Fresh courses just published to the catalog.
            </p>
          )}
        </div>
        <Link
          href="/courses/all"
          className="shrink-0 text-sm font-medium text-on-surface-variant hover:text-primary"
        >
          {isMobile ? "View All" : "View All Courses →"}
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
