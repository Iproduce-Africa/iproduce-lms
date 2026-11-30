import { format } from "date-fns";
import { DEFAULT_COURSE_IMAGE } from "@/lib/admin/dashboard-data";
import type {
  Category,
  CourseOrigin,
  CourseRow,
} from "@/lib/supabase/database.types";

export type AdminCourseStatus = "published" | "draft";

export type AdminCourseStatusFilter = AdminCourseStatus | "all";

export type AdminCourseOriginFilter = CourseOrigin | "all";

export interface AdminCourse {
  id: string;
  title: string;
  instructor: string;
  category: string;
  categorySlug: string;
  enrollment: number;
  status: AdminCourseStatus;
  origin: CourseOrigin;
  createdBy: string | null;
  publicListing: boolean;
  adminDisabled: boolean;
  updatedAt: string;
  image: string;
}

export const adminCourseStatusFilters = [
  { label: "All Status", value: "all" as const },
  { label: "Published", value: "published" as const },
  { label: "Draft", value: "draft" as const },
] as const;

export const adminCourseCategoryFilters = [
  { label: "All Categories", slug: null },
  { label: "Agriculture", slug: "agriculture" },
  { label: "Business", slug: "business" },
  { label: "Technology", slug: "technology" },
  { label: "Management", slug: "management" },
  { label: "Sustainable Development", slug: "sustainable-development" },
] as const;

export const ADMIN_COURSES_PAGE_SIZE = 6;

export const adminCourseStatusStyles: Record<
  AdminCourseStatus,
  { label: string; className: string }
> = {
  published: {
    label: "Published",
    className: "bg-secondary-container/60 text-secondary",
  },
  draft: {
    label: "Draft",
    className: "bg-surface-container-high text-on-surface-variant",
  },
};

export function formatCourseUpdatedAt(date: Date) {
  return format(date, "MMM d, yyyy");
}

/** Maps a courses row (plus its category) to the shape the admin UI renders. */
export function courseRowToAdminCourse(
  row: CourseRow,
  categoriesById: Map<string, Category>,
): AdminCourse {
  const category = row.category_id
    ? categoriesById.get(row.category_id)
    : undefined;

  return {
    id: row.id,
    title: row.title,
    instructor: row.instructor_name,
    category: category?.name ?? "Uncategorized",
    categorySlug: category?.slug ?? "",
    enrollment: row.enrollment_count,
    status: row.status,
    origin: row.origin ?? "platform",
    createdBy: row.created_by,
    publicListing: row.public_listing,
    adminDisabled: row.admin_disabled,
    updatedAt: formatCourseUpdatedAt(new Date(row.updated_at)),
    image: row.thumbnail_url || DEFAULT_COURSE_IMAGE,
  };
}

export function filterAdminCourses(
  courses: AdminCourse[],
  options: {
    query: string;
    status: AdminCourseStatusFilter;
    categorySlug: string | null;
    origin?: AdminCourseOriginFilter;
    createdBy?: string | null;
  },
): AdminCourse[] {
  const normalizedQuery = options.query.trim().toLowerCase();
  const originFilter = options.origin ?? "all";
  const createdBy = options.createdBy ?? null;

  return courses.filter((course) => {
    const matchesStatus =
      options.status === "all" || course.status === options.status;
    const matchesCategory =
      options.categorySlug === null ||
      course.categorySlug === options.categorySlug;
    const matchesOrigin =
      originFilter === "all" || course.origin === originFilter;
    const matchesCreator = createdBy === null || course.createdBy === createdBy;
    const matchesQuery =
      normalizedQuery === "" ||
      course.title.toLowerCase().includes(normalizedQuery) ||
      course.instructor.toLowerCase().includes(normalizedQuery) ||
      course.category.toLowerCase().includes(normalizedQuery);

    return matchesStatus && matchesCategory && matchesOrigin && matchesCreator && matchesQuery;
  });
}

export function paginateAdminCourses<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    currentPage,
    totalPages,
    totalItems: items.length,
  };
}
