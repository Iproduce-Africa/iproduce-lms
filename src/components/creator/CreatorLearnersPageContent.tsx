"use client";

import { format } from "date-fns";
import { AdminCard } from "@/components/admin/AdminCard";
import type { CreatorLearnerRow } from "@/lib/creator/learners-server";

export function CreatorLearnersPageContent({
  learners,
}: {
  learners: CreatorLearnerRow[];
}) {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
          Learners
        </h1>
        <p className="text-sm text-on-surface-variant md:text-base">
          People enrolled in your courses and how far they&apos;ve progressed.
        </p>
      </div>

      {learners.length === 0 ? (
        <AdminCard className="flex flex-col items-center gap-2 px-6 py-12 text-center">
          <p className="text-lg font-semibold text-on-surface">No learners yet</p>
          <p className="max-w-sm text-sm text-on-surface-variant">
            When someone enrolls in one of your courses, they&apos;ll appear here.
          </p>
        </AdminCard>
      ) : (
        <AdminCard className="overflow-x-auto p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-card-border text-xs tracking-wide text-outline uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Learner</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Progress</th>
                <th className="px-4 py-3 font-semibold">Enrolled</th>
              </tr>
            </thead>
            <tbody>
              {learners.map((learner) => (
                <tr
                  key={learner.enrollmentId}
                  className="border-b border-card-border last:border-0"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-on-surface">{learner.name}</p>
                    <p className="text-xs text-outline">{learner.email}</p>
                  </td>
                  <td className="px-4 py-3 text-on-surface-variant">
                    {learner.courseTitle}
                  </td>
                  <td className="px-4 py-3">
                    {learner.completedAt
                      ? "Completed"
                      : `${Math.round(learner.progress)}%`}
                  </td>
                  <td className="px-4 py-3 text-on-surface-variant">
                    {format(new Date(learner.enrolledAt), "MMM d, yyyy")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdminCard>
      )}
    </div>
  );
}
