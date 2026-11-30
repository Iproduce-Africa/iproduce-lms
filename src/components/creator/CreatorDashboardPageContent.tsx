"use client";

import Link from "next/link";
import { PlusIcon } from "@/components/icons/admin";
import { UsersIcon } from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import { CourseImage } from "@/components/learner/CourseImage";
import { adminCourseStatusStyles } from "@/lib/admin/courses-data";
import type { CreatorDashboardData } from "@/lib/creator/dashboard-server";
import { cn } from "@/lib/cn";

export function CreatorDashboardPageContent({
  data,
}: {
  data: CreatorDashboardData;
}) {
  const stats = [
    { label: "Your courses", value: data.stats.totalCourses.value },
    { label: "Published", value: data.stats.publishedCourses.value },
    {
      label: "Learners",
      value: data.stats.learners.value,
      hint: data.stats.learners.change,
    },
    { label: "Avg. completion", value: data.stats.completion.value },
  ];

  return (
    <div className="flex flex-col gap-6 p-4 lg:gap-8 lg:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
            Creator dashboard
          </h1>
          <p className="text-sm text-on-surface-variant md:text-base">
            Track your courses, learners, and publishing activity.
          </p>
        </div>
        <Link
          href="/creator/courses/new?step=1"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container"
        >
          <PlusIcon className="size-5" />
          Create course
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <AdminCard key={stat.label} className="flex flex-col gap-1 p-4">
            <p className="text-xs font-medium tracking-wide text-outline uppercase">
              {stat.label}
            </p>
            <p className="text-2xl font-semibold text-on-surface">{stat.value}</p>
            {"hint" in stat && stat.hint ? (
              <p className="text-xs text-on-surface-variant">{stat.hint}</p>
            ) : null}
          </AdminCard>
        ))}
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-on-surface">Recent courses</h2>
          <Link
            href="/creator/courses"
            className="text-sm font-medium text-primary hover:text-primary-container"
          >
            View all
          </Link>
        </div>

        {data.recentCourses.length === 0 ? (
          <AdminCard className="flex flex-col items-center gap-2 px-6 py-12 text-center">
            <p className="text-lg font-semibold text-on-surface">No courses yet</p>
            <p className="max-w-sm text-sm text-on-surface-variant">
              Create your first course to start teaching on iProduce.
            </p>
          </AdminCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.recentCourses.map((course) => {
              const status = adminCourseStatusStyles[course.status];
              return (
                <Link
                  key={course.id}
                  href={`/creator/courses/${course.id}/edit`}
                  className="group"
                >
                  <AdminCard interactive className="flex h-full flex-col">
                    <CourseImage
                      src={course.image}
                      alt={course.title}
                      className="h-36"
                    />
                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            status.className,
                          )}
                        >
                          {status.label}
                        </span>
                        {course.status === "published" && !course.publicListing && (
                          <span className="text-xs text-outline">Private</span>
                        )}
                      </div>
                      <h3 className="line-clamp-2 text-base font-semibold text-on-surface group-hover:text-primary">
                        {course.title}
                      </h3>
                      <p className="mt-auto flex items-center gap-1.5 text-sm text-on-surface-variant">
                        <UsersIcon className="size-4 text-outline" />
                        {course.enrollment.toLocaleString()} enrolled ·{" "}
                        {course.updated}
                      </p>
                    </div>
                  </AdminCard>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
