"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  ChevronRightIcon,
  ClockIcon,
  SearchIcon,
  StarIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { CourseActionButtons } from "@/components/learner/catalog/CourseActionButtons";
import { CourseImage } from "@/components/learner/CourseImage";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { searchPages } from "@/lib/learner/search-data";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import { cn } from "@/lib/cn";

const popularSearches = [
  "Sustainable farming",
  "Marketing",
  "Logistics",
  "Precision agriculture",
] as const;

type SearchCategory = string;

export function SearchPageContent() {
  const { catalog } = useLearnerLibrary();
  const searchParams = useSearchParams();
  const paramQuery = searchParams.get("q") ?? "";

  const searchCategories = [
    "All",
    ...Array.from(new Set(catalog.map((course) => course.category))),
  ];

  const [query, setQuery] = useState(paramQuery);
  const [lastParamQuery, setLastParamQuery] = useState(paramQuery);
  const [category, setCategory] = useState<SearchCategory>("All");

  // Adopt a new navbar search while already on this page (derived-state sync).
  if (paramQuery !== lastParamQuery) {
    setLastParamQuery(paramQuery);
    setQuery(paramQuery);
  }

  const trimmedQuery = query.trim().toLowerCase();
  const matchedPages = searchPages(trimmedQuery);

  const results = catalog.filter((course) => {
    const matchesCategory = category === "All" || course.category === category;
    const matchesQuery =
      trimmedQuery === "" ||
      course.title.toLowerCase().includes(trimmedQuery) ||
      course.category.toLowerCase().includes(trimmedQuery);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-outline" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search for courses, skills, categories..."
          autoFocus
          className="h-12 w-full rounded-xl border border-card-border bg-surface-container-low pl-11 pr-3 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:outline-none"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {searchCategories.map((item) => {
          const isActive = category === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container",
              )}
            >
              {item}
            </button>
          );
        })}
      </div>

      {trimmedQuery === "" && category === "All" && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold tracking-wide text-on-surface-variant uppercase">
            Popular Searches
          </p>
          <div className="flex flex-wrap gap-2">
            {popularSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="rounded-full border border-card-border bg-surface-container-lowest px-3.5 py-1.5 text-sm text-on-surface-variant transition-colors hover:bg-surface-container-low"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {matchedPages.length > 0 && category === "All" && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold tracking-wide text-on-surface-variant uppercase">
            Pages
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {matchedPages.map((page) => (
              <Link key={page.href} href={page.href} className="group block">
                <LearnerCard
                  interactive
                  className="flex items-center gap-3 p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-on-surface">
                      {page.label}
                    </p>
                    <p className="truncate text-xs text-on-surface-variant">
                      {page.description}
                    </p>
                  </div>
                  <ChevronRightIcon className="size-4 shrink-0 text-outline transition-colors group-hover:text-primary" />
                </LearnerCard>
              </Link>
            ))}
          </div>
        </div>
      )}

      {results.length === 0 && matchedPages.length === 0 ? (
        <LearnerCard className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <SearchIcon className="size-10 text-outline-variant" />
          <p className="text-lg font-semibold text-on-surface">
            No results found
          </p>
          <p className="max-w-sm text-sm text-on-surface-variant">
            We couldn&apos;t find anything for &ldquo;{query}&rdquo;. Try a
            different keyword or browse the full catalog.
          </p>
          <Link
            href="/learner/courses"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Browse Course Catalog →
          </Link>
        </LearnerCard>
      ) : results.length === 0 ? (
        <p className="text-sm text-on-surface-variant">
          No courses match &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-on-surface-variant">
            {trimmedQuery === ""
              ? `Browse all ${results.length} courses`
              : `${results.length} result${results.length === 1 ? "" : "s"} for "${query}"`}
          </p>
          {results.map((course) => (
            <Link
              key={course.id}
              href={`/learner/courses/${course.id}`}
              className="group block"
            >
              <LearnerCard interactive className="flex gap-4 p-3">
                <CourseImage
                  src={course.image}
                  alt={course.title}
                  className="h-24 w-28 shrink-0 rounded-xl sm:w-36"
                  imageClassName="card-media-zoom"
                  sizes="144px"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                  <div className="flex flex-col gap-1">
                    <p className="text-[10px] font-bold tracking-wide text-secondary uppercase">
                      {course.category}
                    </p>
                    <h3 className="line-clamp-2 text-sm font-semibold text-on-surface sm:text-base">
                      {course.title}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-on-surface-variant">
                    <span className="flex items-center gap-1">
                      <StarIcon className="size-3.5 text-tertiary-container" />
                      {course.rating > 0 ? course.rating : "New"}
                    </span>
                    <span className="hidden items-center gap-1 sm:flex">
                      <ClockIcon className="size-3.5" />
                      {course.duration}
                    </span>
                    {course.students && (
                      <span className="hidden items-center gap-1 sm:flex">
                        <UsersIcon className="size-3.5" />
                        {course.students}
                      </span>
                    )}
                    <span className="ml-auto text-sm font-bold text-secondary">
                      {course.price}
                    </span>
                  </div>
                </div>
                <div className="hidden self-center sm:block">
                  <CourseActionButtons courseId={course.id} size="sm" />
                </div>
              </LearnerCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
