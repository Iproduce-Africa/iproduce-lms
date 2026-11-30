"use client";

import { useMemo, useState } from "react";
import { SearchIcon } from "@/components/icons/learner";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { TrendingCourseCard } from "@/components/learner/catalog/TrendingCourses";
import {
  courseCategories,
  type CourseCategorySlug,
} from "@/lib/learner/catalog-data";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import { cn } from "@/lib/cn";

const filterOptions: Array<{ label: string; slug: CourseCategorySlug | null }> = [
  { label: "All Courses", slug: null },
  ...courseCategories.map((category) => ({
    label: category.name,
    slug: category.slug,
  })),
];

export function AllCoursesPageContent() {
  const { catalog } = useLearnerLibrary();
  const [query, setQuery] = useState("");
  const [activeSlug, setActiveSlug] = useState<CourseCategorySlug | null>(null);

  const trimmedQuery = query.trim().toLowerCase();

  const results = useMemo(
    () =>
      catalog.filter((course) => {
        const matchesCategory =
          activeSlug === null || course.categorySlug === activeSlug;
        const matchesQuery =
          trimmedQuery === "" ||
          course.title.toLowerCase().includes(trimmedQuery) ||
          course.category.toLowerCase().includes(trimmedQuery);
        return matchesCategory && matchesQuery;
      }),
    [catalog, activeSlug, trimmedQuery],
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-outline" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search all courses..."
          className="h-12 w-full rounded-xl border border-card-border bg-surface-container-low pl-11 pr-3 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:outline-none"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {filterOptions.map((option) => {
          const isActive = activeSlug === option.slug;
          return (
            <button
              key={option.label}
              type="button"
              onClick={() => setActiveSlug(option.slug)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {results.length === 0 ? (
        <LearnerCard className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <SearchIcon className="size-10 text-outline-variant" />
          <p className="text-lg font-semibold text-on-surface">
            No courses found
          </p>
          <p className="max-w-sm text-sm text-on-surface-variant">
            Nothing matches your search{activeSlug ? " in this category" : ""}.
            Try a different keyword or filter.
          </p>
        </LearnerCard>
      ) : (
        <>
          <p className="text-sm text-on-surface-variant">
            Showing {results.length} {results.length === 1 ? "course" : "courses"}
          </p>
          <div className="hidden gap-4 md:grid-cols-2 xl:grid-cols-3 lg:grid">
            {results.map((course, index) => (
              <TrendingCourseCard
                key={course.id}
                course={course}
                variant="desktop"
                priority={index === 0}
              />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:hidden">
            {results.map((course, index) => (
              <TrendingCourseCard
                key={course.id}
                course={course}
                variant="mobile"
                priority={index === 0}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
