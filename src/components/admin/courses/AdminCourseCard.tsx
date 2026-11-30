"use client";

import Link from "next/link";
import { useMemo } from "react";
import { EyeOffIcon, PencilIcon } from "@/components/icons/admin";
import {
  CircleCheckIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import { CourseImage } from "@/components/learner/CourseImage";
import { ActionMenu, type ActionMenuItem } from "@/components/ui/ActionMenu";
import {
  adminCourseStatusStyles,
  type AdminCourse,
} from "@/lib/admin/courses-data";
import { useCourseWorkspace } from "@/lib/course-workspace-context";
import { getCourseSharePath } from "@/lib/course-workspace";
import { cardMediaZoomClass } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { useShare } from "@/lib/use-share";

interface AdminCourseCardProps {
  course: AdminCourse;
  onEdit: (courseId: string) => void;
  onDelete: (courseId: string) => void;
  onPublish: (courseId: string) => void;
  onUnpublish: (courseId: string) => void;
  onDisable?: (courseId: string) => void;
  onEnable?: (courseId: string) => void;
}

export function AdminCourseCard({
  course,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onDisable,
  onEnable,
}: AdminCourseCardProps) {
  const { coursesPath } = useCourseWorkspace();
  const { share, copied } = useShare();
  const editHref = `${coursesPath}/${course.id}/edit`;
  const status = course.adminDisabled
    ? {
        label: "Disabled",
        className: "bg-error-container text-on-error-container",
      }
    : adminCourseStatusStyles[course.status];

  const menuItems = useMemo(() => {
    const items: ActionMenuItem[] = [
      {
        id: "edit",
        label: "Edit",
        icon: <PencilIcon className="size-4" />,
        onClick: () => onEdit(course.id),
      },
    ];

    if (
      course.status === "published" &&
      !course.publicListing &&
      !course.adminDisabled
    ) {
      items.push({
        id: "share",
        label: copied ? "Link copied" : "Copy private link",
        icon: <UsersIcon className="size-4" />,
        onClick: () => {
          void share({
            title: course.title,
            url: `${window.location.origin}${getCourseSharePath(course.id)}`,
          });
        },
      });
    }

    if (!course.adminDisabled) {
      items.push(
        course.status === "published"
          ? {
              id: "unpublish",
              label: "Unpublish",
              icon: <EyeOffIcon className="size-4" />,
              onClick: () => onUnpublish(course.id),
            }
          : {
              id: "publish",
              label: "Publish",
              icon: <CircleCheckIcon className="size-4" />,
              onClick: () => onPublish(course.id),
            },
      );
    }

    if (course.origin === "creator" && onDisable && !course.adminDisabled) {
      items.push({
        id: "disable",
        label: "Disable course",
        icon: <EyeOffIcon className="size-4" />,
        onClick: () => onDisable(course.id),
        destructive: true,
      });
    }

    if (course.adminDisabled && onEnable) {
      items.push({
        id: "enable",
        label: "Re-enable course",
        icon: <CircleCheckIcon className="size-4" />,
        onClick: () => onEnable(course.id),
      });
    }

    items.push({
      id: "delete",
      label: "Delete",
      icon: <TrashIcon className="size-4" />,
      onClick: () => onDelete(course.id),
      destructive: true,
    });

    return items;
  }, [
    copied,
    course.adminDisabled,
    course.id,
    course.origin,
    course.publicListing,
    course.status,
    course.title,
    onDelete,
    onDisable,
    onEdit,
    onEnable,
    onPublish,
    onUnpublish,
    share,
  ]);

  return (
    <div className="group h-full">
      <AdminCard interactive className="relative flex h-full flex-col">
        <div className="relative overflow-hidden">
          <Link href={editHref} className="block">
            <CourseImage
              src={course.image}
              alt={course.title}
              className="h-44"
              imageClassName={cardMediaZoomClass}
            />
          </Link>
          <span
            className={cn(
              "absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold",
              status.className,
            )}
          >
            {status.label}
          </span>
          {course.origin === "creator" && (
            <span className="absolute top-3 right-3 rounded-full bg-surface-container-lowest/90 px-3 py-1 text-xs font-semibold text-on-surface-variant">
              Creator
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={editHref}
              className="min-w-0 truncate text-xs font-medium text-secondary hover:text-primary"
            >
              {course.category}
            </Link>
            <ActionMenu
              ariaLabel={`Actions for ${course.title}`}
              items={menuItems}
              className="shrink-0"
            />
          </div>

          <Link href={editHref} className="flex flex-1 flex-col gap-3">
            <h3 className="line-clamp-2 text-base font-semibold text-on-surface group-hover:text-primary">
              {course.title}
            </h3>

            <div className="mt-auto flex flex-col gap-2 text-sm text-on-surface-variant">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 truncate">{course.instructor}</p>
                <span className="shrink-0 text-xs text-outline">
                  {course.updatedAt}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5">
                <UsersIcon className="size-4 text-outline" />
                {course.enrollment.toLocaleString()} enrolled
                {!course.publicListing &&
                  course.status === "published" &&
                  !course.adminDisabled && (
                    <span className="text-xs text-outline">· Private</span>
                  )}
              </span>
            </div>
          </Link>
        </div>
      </AdminCard>
    </div>
  );
}
