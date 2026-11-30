"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AssignmentsIcon,
  CartIcon,
  CatalogIcon,
  CertificatesIcon,
  CoursesIcon,
  CreditCardIcon,
  DashboardIcon,
  HeartIcon,
  ProfileIcon,
  SearchIcon,
  SettingsIcon,
  SupportIcon,
  TrendUpIcon,
} from "@/components/icons/learner";
import { CourseImage } from "@/components/learner/CourseImage";
import {
  searchCourses,
  searchPages,
  type SearchablePageIcon,
} from "@/lib/learner/search-data";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import { cn } from "@/lib/cn";

const pageIconMap: Record<
  SearchablePageIcon,
  typeof DashboardIcon
> = {
  dashboard: DashboardIcon,
  catalog: CatalogIcon,
  trending: TrendUpIcon,
  courses: CoursesIcon,
  assignments: AssignmentsIcon,
  certificates: CertificatesIcon,
  profile: ProfileIcon,
  settings: SettingsIcon,
  cart: CartIcon,
  checkout: CreditCardIcon,
  heart: HeartIcon,
  support: SupportIcon,
};

interface GlobalSearchProps {
  className?: string;
}

export function GlobalSearch({ className }: GlobalSearchProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const { catalog } = useLearnerLibrary();
  const trimmedQuery = query.trim();
  const courses = searchCourses(catalog, trimmedQuery).slice(0, 4);
  const pages = searchPages(trimmedQuery).slice(0, 4);
  const hasResults = courses.length > 0 || pages.length > 0;
  const showDropdown = open && trimmedQuery !== "";

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const searchHref = `/learner/search?q=${encodeURIComponent(trimmedQuery)}`;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (trimmedQuery === "") return;
    setOpen(false);
    router.push(searchHref);
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <form onSubmit={handleSubmit} role="search">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-outline" />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search courses, pages, or skills..."
          aria-label="Search the platform"
          className="h-12 w-full rounded-full border border-card-border bg-surface-container-low pl-12 pr-4 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:outline-none"
        />
      </form>

      {showDropdown && (
        <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-xl border border-card-border bg-surface-container-lowest shadow-modal">
          {hasResults ? (
            <div className="max-h-[70vh] overflow-y-auto">
              {courses.length > 0 && (
                <div className="flex flex-col py-2">
                  <p className="px-4 pb-1.5 pt-1 text-[10px] font-bold tracking-wide text-on-surface-variant uppercase">
                    Courses
                  </p>
                  {courses.map((course) => (
                    <Link
                      key={course.id}
                      href={`/learner/courses/${course.id}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-4 py-2 transition-colors hover:bg-surface-container-low"
                    >
                      <CourseImage
                        src={course.image}
                        alt=""
                        className="h-10 w-14 shrink-0 rounded-lg"
                        sizes="56px"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-on-surface">
                          {course.title}
                        </p>
                        <p className="text-[10px] font-bold tracking-wide text-secondary uppercase">
                          {course.category}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-secondary">
                        {course.price}
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {pages.length > 0 && (
                <div
                  className={cn(
                    "flex flex-col py-2",
                    courses.length > 0 && "border-t border-card-border",
                  )}
                >
                  <p className="px-4 pb-1.5 pt-1 text-[10px] font-bold tracking-wide text-on-surface-variant uppercase">
                    Pages
                  </p>
                  {pages.map((page) => {
                    const Icon = pageIconMap[page.icon];
                    return (
                      <Link
                        key={page.href}
                        href={page.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 transition-colors hover:bg-surface-container-low"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant">
                          <Icon className="size-4.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-on-surface">
                            {page.label}
                          </p>
                          <p className="truncate text-xs text-on-surface-variant">
                            {page.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              <Link
                href={searchHref}
                onClick={() => setOpen(false)}
                className="block border-t border-card-border px-4 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-container-low"
              >
                See all results for &ldquo;{trimmedQuery}&rdquo;
              </Link>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
              <SearchIcon className="size-8 text-outline-variant" />
              <p className="text-sm font-semibold text-on-surface">
                No matches for &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="text-xs text-on-surface-variant">
                Try a different keyword, or browse the course catalog.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
