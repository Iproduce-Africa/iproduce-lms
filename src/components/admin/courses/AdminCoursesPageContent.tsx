"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlusIcon } from "@/components/icons/admin";
import { SearchIcon } from "@/components/icons/learner";
import { AdminCourseCard } from "@/components/admin/courses/AdminCourseCard";
import { AdminCard } from "@/components/admin/AdminCard";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { Pagination } from "@/components/ui/Pagination";
import {
  ADMIN_COURSES_PAGE_SIZE,
  adminCourseCategoryFilters,
  adminCourseStatusFilters,
  filterAdminCourses,
  formatCourseUpdatedAt,
  paginateAdminCourses,
  type AdminCourse,
  type AdminCourseOriginFilter,
  type AdminCourseStatus,
  type AdminCourseStatusFilter,
} from "@/lib/admin/courses-data";
import { hasAdminPermission } from "@/lib/admin/permissions";
import { useAuth } from "@/lib/auth/auth-context";
import { useCourseWorkspace } from "@/lib/course-workspace-context";
import { createClient } from "@/lib/supabase/client";

const createCourseLinkClassName =
  "inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:self-center";

const statusFilterOptions = adminCourseStatusFilters.map((option) => ({
  value: option.value,
  label: option.label,
}));

const categoryFilterOptions = adminCourseCategoryFilters.map((option) => ({
  value: option.slug ?? "",
  label: option.label,
}));

const originFilterOptions: Array<{
  value: AdminCourseOriginFilter;
  label: string;
}> = [
  { value: "all", label: "All origins" },
  { value: "platform", label: "Platform" },
  { value: "creator", label: "Creator" },
];

export function AdminCoursesPageContent({
  initialCourses,
  initialCreatorId = null,
  initialOrigin = "all",
}: {
  initialCourses: AdminCourse[];
  initialCreatorId?: string | null;
  initialOrigin?: AdminCourseOriginFilter;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { workspace, coursesPath } = useCourseWorkspace();
  // The RPC enforces this too; hiding the actions keeps admins without the
  // grant from clicking into a guaranteed error.
  const canModerate =
    workspace === "admin" &&
    hasAdminPermission(user?.role, user?.permissions, "creators");
  const supabase = useMemo(() => createClient(), []);
  const [courses, setCourses] = useState(initialCourses);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<AdminCourseStatusFilter>("all");
  const [categorySlug, setCategorySlug] = useState<string | null>(null);
  const [originFilter, setOriginFilter] =
    useState<AdminCourseOriginFilter>(initialOrigin);
  const [page, setPage] = useState(1);

  // Reset pagination when filters change (state adjusted during render
  // instead of an effect; paginateAdminCourses clamps out-of-range pages).
  const filtersKey = `${query}|${statusFilter}|${categorySlug ?? ""}|${originFilter}`;
  const [prevFiltersKey, setPrevFiltersKey] = useState(filtersKey);
  if (filtersKey !== prevFiltersKey) {
    setPrevFiltersKey(filtersKey);
    setPage(1);
  }

  const filteredCourses = useMemo(
    () =>
      filterAdminCourses(courses, {
        query,
        status: statusFilter,
        categorySlug,
        origin: workspace === "admin" ? originFilter : "all",
        createdBy: workspace === "admin" ? initialCreatorId : null,
      }),
    [courses, query, statusFilter, categorySlug, originFilter, workspace, initialCreatorId],
  );

  const handleEdit = useCallback(
    (courseId: string) => {
      router.push(`${coursesPath}/${courseId}/edit`);
    },
    [router, coursesPath],
  );

  const handleDelete = useCallback(
    async (courseId: string) => {
      const { error } = await supabase
        .from("courses")
        .delete()
        .eq("id", courseId);

      if (error) {
        console.error("Failed to delete course:", error.message);
        return;
      }

      setCourses((prev) => prev.filter((course) => course.id !== courseId));
    },
    [supabase],
  );

  const setCourseStatus = useCallback(
    async (courseId: string, status: AdminCourseStatus) => {
      const { error } = await supabase
        .from("courses")
        .update({ status })
        .eq("id", courseId);

      if (error) {
        console.error("Failed to update course status:", error.message);
        return;
      }

      setCourses((prev) =>
        prev.map((course) =>
          course.id === courseId
            ? {
                ...course,
                status,
                updatedAt: formatCourseUpdatedAt(new Date()),
              }
            : course,
        ),
      );
    },
    [supabase],
  );

  const handlePublish = useCallback(
    (courseId: string) => void setCourseStatus(courseId, "published"),
    [setCourseStatus],
  );

  const handleUnpublish = useCallback(
    (courseId: string) => void setCourseStatus(courseId, "draft"),
    [setCourseStatus],
  );

  const handleDisable = useCallback(
    async (courseId: string, disabled: boolean) => {
      const { error } = await supabase.rpc("admin_set_course_disabled", {
        target_course_id: courseId,
        is_disabled: disabled,
        reason: disabled ? "Removed by administrator" : "",
      });

      if (error) {
        console.error("Failed to update course moderation:", error.message);
        return;
      }

      setCourses((prev) =>
        prev.map((course) =>
          course.id === courseId
            ? {
                ...course,
                adminDisabled: disabled,
                status: disabled ? "draft" : course.status,
                publicListing: disabled ? false : course.publicListing,
                updatedAt: formatCourseUpdatedAt(new Date()),
              }
            : course,
        ),
      );
    },
    [supabase],
  );

  const pagination = useMemo(
    () =>
      paginateAdminCourses(
        filteredCourses,
        page,
        ADMIN_COURSES_PAGE_SIZE,
      ),
    [filteredCourses, page],
  );

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
            Courses
          </h1>
          <p className="text-sm text-on-surface-variant md:text-base">
            {workspace === "creator"
              ? "Create, publish, and share your own courses."
              : initialCreatorId
                ? "Showing courses from the selected creator."
                : "Manage, publish, and organize your course catalog."}
          </p>
          {workspace === "admin" && initialCreatorId ? (
            <Link
              href="/admin/courses"
              className="text-sm font-medium text-primary hover:text-primary-container"
            >
              Show all courses
            </Link>
          ) : null}
        </div>
        <Link href={`${coursesPath}/new?step=1`} className={createCourseLinkClassName}>
          <PlusIcon className="size-5" />
          Create New Course
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[10rem] flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-outline" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search courses, instructors, or categories..."
            className="h-10 w-full rounded-lg border border-card-border bg-surface-container-low pl-9 pr-3 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:bg-surface-container-lowest focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          <DropdownSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={statusFilterOptions}
            ariaLabel="Filter by status"
            size="compact"
            className="min-w-0 flex-1 sm:min-w-[8.5rem] sm:flex-none"
          />
          <DropdownSelect
            value={categorySlug ?? ""}
            onChange={(value) => setCategorySlug(value === "" ? null : value)}
            options={categoryFilterOptions}
            ariaLabel="Filter by category"
            size="compact"
            className="min-w-0 flex-1 sm:min-w-[10rem] sm:flex-none"
          />
          {workspace === "admin" && (
            <DropdownSelect
              value={originFilter}
              onChange={setOriginFilter}
              options={originFilterOptions}
              ariaLabel="Filter by origin"
              size="compact"
              className="min-w-0 flex-1 sm:min-w-[8.5rem] sm:flex-none"
            />
          )}
        </div>
      </div>

      {pagination.totalItems === 0 ? (
        <AdminCard className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <SearchIcon className="size-10 text-outline-variant" />
          <p className="text-lg font-semibold text-on-surface">No courses found</p>
          <p className="max-w-sm text-sm text-on-surface-variant">
            Nothing matches your search or filters. Try adjusting them or create a
            new course.
          </p>
        </AdminCard>
      ) : (
        <>
          <p className="text-sm text-on-surface-variant">
            Showing {(pagination.currentPage - 1) * ADMIN_COURSES_PAGE_SIZE + 1}
            –
            {Math.min(
              pagination.currentPage * ADMIN_COURSES_PAGE_SIZE,
              pagination.totalItems,
            )}{" "}
            of {pagination.totalItems} courses
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pagination.items.map((course) => (
              <AdminCourseCard
                key={course.id}
                course={course}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onPublish={handlePublish}
                onUnpublish={handleUnpublish}
                onDisable={
                  canModerate
                    ? (courseId) => void handleDisable(courseId, true)
                    : undefined
                }
                onEnable={
                  canModerate
                    ? (courseId) => void handleDisable(courseId, false)
                    : undefined
                }
              />
            ))}
          </div>

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
            className="pt-2"
          />
        </>
      )}
    </div>
  );
}
