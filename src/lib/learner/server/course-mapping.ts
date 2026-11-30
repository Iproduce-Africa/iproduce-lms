import type { CatalogCourse, CourseCategorySlug } from "@/lib/learner/catalog-data";
import { getCourseCategory } from "@/lib/learner/catalog-data";
import { slugifyCourseTitle } from "@/lib/learner/course-slug";
import type { CourseListingItem } from "@/lib/learner/library-data";
import type { CourseRow } from "@/lib/supabase/database.types";

/** Course row joined with its category and nested lesson durations. */
export interface CatalogCourseRow extends CourseRow {
  categories: { name: string; slug: string } | null;
  modules: Array<{ lessons: Array<{ duration: string }> }>;
}

export const CATALOG_COURSE_SELECT =
  "*, categories(name, slug), modules(lessons(duration))" as const;

const DEFAULT_CATEGORY_SLUG: CourseCategorySlug = "agriculture";

const categoryBadgeColors: Record<CourseCategorySlug, string> = {
  agriculture: "bg-primary text-on-primary",
  business: "bg-secondary text-on-secondary",
  technology: "bg-tertiary-container text-on-tertiary-container",
  management: "bg-primary-container text-on-primary-container",
  "sustainable-development": "bg-primary text-on-primary",
};

export function resolveCategorySlug(slug?: string | null): CourseCategorySlug {
  return getCourseCategory(slug ?? "")?.slug ?? DEFAULT_CATEGORY_SLUG;
}

/** Thumbnail with a category-themed fallback for courses without one. */
export function resolveCourseImage(
  thumbnailUrl: string | null,
  categorySlug: CourseCategorySlug,
): string {
  if (thumbnailUrl) return thumbnailUrl;
  return (
    getCourseCategory(categorySlug)?.image ??
    "/images/courses/sustainable-farming.jpg"
  );
}

/** Discounted price when inside the discount window, else the base price. */
export function getEffectivePrice(course: CourseRow): number {
  if (course.pricing_type === "free") return 0;
  const base = course.price ?? 0;
  if (course.discount_price == null) return base;

  const now = Date.now();
  const starts = course.discount_starts_at
    ? Date.parse(course.discount_starts_at)
    : null;
  const ends = course.discount_ends_at
    ? Date.parse(course.discount_ends_at)
    : null;
  if (starts !== null && now < starts) return base;
  if (ends !== null && now > ends) return base;

  return Math.min(course.discount_price, base);
}

export function formatPrice(amount: number): string {
  return amount <= 0 ? "Free" : `$${amount.toFixed(2)}`;
}

/** 8500 → "8.5k", 980 → "980". */
export function formatCount(value: number): string {
  if (value >= 1000) {
    const compact = value / 1000;
    return `${compact >= 10 ? Math.round(compact) : Math.round(compact * 10) / 10}k`;
  }
  return String(value);
}

/** "MM:SS" (or "M:SS") → seconds; malformed values count as zero. */
export function parseDurationSeconds(duration: string): number {
  const match = /^(\d+):(\d{1,2})$/.exec(duration.trim());
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Total seconds → "24h 45m" / "45m" / "—" for empty curricula. */
export function formatTotalDuration(totalSeconds: number): string {
  if (totalSeconds <= 0) return "—";
  const totalMinutes = Math.max(1, Math.round(totalSeconds / 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function courseDurationSeconds(row: CatalogCourseRow): number {
  return row.modules.reduce(
    (courseTotal, module) =>
      courseTotal +
      module.lessons.reduce(
        (moduleTotal, lesson) =>
          moduleTotal + parseDurationSeconds(lesson.duration),
        0,
      ),
    0,
  );
}

export function courseLessonCount(row: CatalogCourseRow): number {
  return row.modules.reduce((total, module) => total + module.lessons.length, 0);
}

export function catalogRowToCatalogCourse(row: CatalogCourseRow): CatalogCourse {
  const categorySlug = resolveCategorySlug(row.categories?.slug);
  const effectivePrice = getEffectivePrice(row);

  // Defensive against DBs that haven't run the reviews migration yet.
  const ratingCount = Number(row.rating_count ?? 0);
  const ratingAvg = Number(row.rating_avg ?? 0);

  return {
    id: row.id,
    title: row.title,
    slug: slugifyCourseTitle(row.title),
    category: row.categories?.name ?? "General",
    categorySlug,
    categoryColor: categoryBadgeColors[categorySlug],
    rating: ratingCount > 0 ? Math.round(ratingAvg * 10) / 10 : 0,
    reviews: formatCount(ratingCount),
    duration: formatTotalDuration(courseDurationSeconds(row)),
    // Empty when the author hid enrolled counts; cards skip rendering it.
    students: row.show_enrolled_count ? formatCount(row.enrollment_count) : "",
    price: formatPrice(effectivePrice),
    image: resolveCourseImage(row.thumbnail_url, categorySlug),
    free: effectivePrice <= 0,
    createdAt: row.created_at,
  };
}

export function catalogRowToListing(row: CatalogCourseRow): CourseListingItem {
  const course = catalogRowToCatalogCourse(row);
  const effectivePrice = getEffectivePrice(row);
  const basePrice = row.pricing_type === "paid" ? (row.price ?? 0) : 0;

  return {
    id: course.id,
    title: course.title,
    image: course.image,
    price: course.price,
    originalPrice:
      effectivePrice < basePrice ? formatPrice(basePrice) : undefined,
    category: course.category,
    duration: course.duration,
    free: course.free,
  };
}
