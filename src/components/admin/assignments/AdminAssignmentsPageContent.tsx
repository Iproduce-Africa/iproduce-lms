"use client";

import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { AdminCard } from "@/components/admin/AdminCard";
import type { AdminAssignmentsData } from "@/lib/admin/assignments-data";

export function AdminAssignmentsPageContent({
  data,
}: {
  data: AdminAssignmentsData;
}) {
  return (
    <div className="flex flex-col gap-6 p-4 lg:gap-8 lg:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
          Assignments
        </h1>
        <p className="max-w-2xl text-sm text-on-surface-variant md:text-base">
          Quiz lessons across your courses. Open a course to edit questions and
          publish updates.
        </p>
      </div>

      <AdminCard className="overflow-hidden">
        {data.assignments.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center sm:px-6">
            <p className="text-sm text-on-surface-variant">
              No quiz assignments yet. Add a quiz lesson in the course builder.
            </p>
            <Link
              href="/admin/courses/new?step=1"
              className="text-sm font-semibold text-primary hover:text-primary-container"
            >
              Create a course
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-card-border bg-surface-container-low/50">
                  <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                    Assignment
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                    Course
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                    Module
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                    Questions
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                    Updated
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.assignments.map((assignment) => (
                  <tr
                    key={assignment.id}
                    className="border-b border-card-border last:border-b-0"
                  >
                    <td className="px-4 py-4 sm:px-6">
                      <Link
                        href={`/admin/courses/${assignment.courseId}/edit`}
                        className="font-semibold text-primary hover:text-primary-container"
                      >
                        {assignment.title}
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-on-surface-variant sm:px-6">
                      {assignment.courseTitle}
                    </td>
                    <td className="px-4 py-4 text-on-surface-variant sm:px-6">
                      {assignment.moduleTitle}
                    </td>
                    <td className="px-4 py-4 text-on-surface-variant sm:px-6">
                      {assignment.questionCount}
                    </td>
                    <td className="px-4 py-4 text-on-surface-variant sm:px-6">
                      {formatDistanceToNowStrict(
                        new Date(assignment.updatedAt),
                        { addSuffix: true },
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
