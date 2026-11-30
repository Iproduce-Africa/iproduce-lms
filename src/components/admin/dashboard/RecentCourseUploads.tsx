"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { EyeOffIcon, PencilIcon } from "@/components/icons/admin";
import { CircleCheckIcon, TrashIcon } from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import {
  RowActionsMenu,
  rowAction,
} from "@/components/admin/RowActionsMenu";
import {
  uploadStatusStyles,
  type RecentCourseUpload,
  type UploadStatus,
} from "@/lib/admin/dashboard-data";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";

function isPublished(status: UploadStatus) {
  return status === "published" || status === "live";
}

export function RecentCourseUploads({
  courses: initialCourses,
}: {
  courses: RecentCourseUpload[];
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [courses, setCourses] = useState(initialCourses);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const handleEdit = useCallback(
    (courseId: string) => {
      router.push(`/admin/courses/${courseId}/edit`);
    },
    [router],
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
      router.refresh();
    },
    [router, supabase],
  );

  const setCourseStatus = useCallback(
    async (courseId: string, status: "published" | "draft") => {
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
          course.id === courseId ? { ...course, status } : course,
        ),
      );
      router.refresh();
    },
    [router, supabase],
  );

  return (
    <AdminCard className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-card-border px-6 py-4">
        <h2 className="text-base font-semibold text-on-surface">
          Recent Course Uploads
        </h2>
        <Link
          href="/admin/courses"
          className="text-sm font-semibold text-primary hover:text-primary-container"
        >
          View All
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-card-border bg-surface-container-low/50">
              <th className="px-6 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase">
                Course Name
              </th>
              <th className="px-6 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase">
                Instructor
              </th>
              <th className="px-6 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase">
                Enrollment
              </th>
              <th className="w-14 px-4 py-3" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => {
              const status = uploadStatusStyles[course.status];
              const published = isPublished(course.status);

              return (
                <tr
                  key={course.id}
                  className="border-b border-card-border last:border-b-0"
                >
                  <td className="px-6 py-4 font-medium text-on-surface">
                    {course.name}
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant">
                    {course.instructor}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                        status.className,
                      )}
                    >
                      {status.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-on-surface-variant">
                    {course.enrollment.toLocaleString()}
                  </td>
                  <td className="px-4 py-4">
                    <RowActionsMenu
                      label={`Actions for ${course.name}`}
                      open={openMenuId === course.id}
                      onOpenChange={(open) =>
                        setOpenMenuId(open ? course.id : null)
                      }
                      items={[
                        rowAction("edit", "Edit", PencilIcon, () =>
                          handleEdit(course.id),
                        ),
                        published
                          ? rowAction(
                              "unpublish",
                              "Unpublish",
                              EyeOffIcon,
                              () => void setCourseStatus(course.id, "draft"),
                            )
                          : rowAction(
                              "publish",
                              "Publish",
                              CircleCheckIcon,
                              () =>
                                void setCourseStatus(course.id, "published"),
                            ),
                        rowAction(
                          "delete",
                          "Delete",
                          TrashIcon,
                          () => void handleDelete(course.id),
                          true,
                        ),
                      ]}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminCard>
  );
}
