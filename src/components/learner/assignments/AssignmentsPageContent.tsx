"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AssignmentsIcon,
  CheckIcon,
  ClockIcon,
  DocumentIcon,
} from "@/components/icons/learner";
import { LearnerCard } from "@/components/learner/LearnerCard";
import {
  assignmentFilters,
  matchesAssignmentFilter,
  type AssignmentFilter,
  type AssignmentStatus,
  type LearnerAssignmentsData,
} from "@/lib/learner/assignments-data";
import { cn } from "@/lib/cn";

const statusChip: Record<AssignmentStatus, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "bg-tertiary-fixed text-on-tertiary-fixed",
  },
  graded: {
    label: "Graded",
    className: "bg-primary-fixed text-primary",
  },
};

const statusAccent: Record<AssignmentStatus, string> = {
  pending: "border-l-tertiary-container",
  graded: "border-l-primary",
};

function SummaryCard({
  icon: Icon,
  iconClassName,
  label,
  value,
}: {
  icon: typeof ClockIcon;
  iconClassName: string;
  label: string;
  value: string;
}) {
  return (
    <LearnerCard className="flex items-center gap-3 p-4">
      <div
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full",
          iconClassName,
        )}
      >
        <Icon className="size-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xl font-bold text-on-surface">{value}</p>
        <p className="truncate text-xs text-on-surface-variant">{label}</p>
      </div>
    </LearnerCard>
  );
}

export function AssignmentsPageContent({
  data,
}: {
  data: LearnerAssignmentsData;
}) {
  const [filter, setFilter] = useState<AssignmentFilter>("All");
  const { assignments, averageGrade } = data;

  const filtered = useMemo(
    () =>
      assignments.filter((assignment) =>
        matchesAssignmentFilter(assignment, filter),
      ),
    [assignments, filter],
  );

  const pendingCount = assignments.filter((a) => a.status === "pending").length;
  const gradedCount = assignments.filter((a) => a.status === "graded").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <SummaryCard
          icon={ClockIcon}
          iconClassName="bg-tertiary-fixed text-on-tertiary-fixed"
          label="Pending"
          value={String(pendingCount)}
        />
        <SummaryCard
          icon={CheckIcon}
          iconClassName="bg-primary-fixed text-primary"
          label="Graded"
          value={String(gradedCount)}
        />
        <SummaryCard
          icon={DocumentIcon}
          iconClassName="bg-secondary-container text-on-secondary-container"
          label="Total Quizzes"
          value={String(assignments.length)}
        />
        <SummaryCard
          icon={AssignmentsIcon}
          iconClassName="bg-surface-container-high text-on-surface-variant"
          label="Average Grade"
          value={averageGrade === null ? "—" : `${averageGrade}%`}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {assignmentFilters.map((item) => {
          const isActive = filter === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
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

      {filtered.length === 0 ? (
        <LearnerCard className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <AssignmentsIcon className="size-10 text-outline-variant" />
          <p className="text-lg font-semibold text-on-surface">
            Nothing here yet
          </p>
          <p className="max-w-sm text-sm text-on-surface-variant">
            Quizzes from your enrolled courses will appear here.
            Enroll in a course to get started.
          </p>
        </LearnerCard>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((assignment) => {
            const chip = statusChip[assignment.status];
            return (
              <LearnerCard
                key={assignment.id}
                className={cn(
                  "flex flex-col gap-4 border-l-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5",
                  statusAccent[assignment.status],
                )}
              >
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase",
                        chip.className,
                      )}
                    >
                      {chip.label}
                    </span>
                    <span className="text-[10px] font-bold tracking-wide text-on-surface-variant uppercase">
                      Quiz • {assignment.questionCount}{" "}
                      {assignment.questionCount === 1 ? "question" : "questions"}
                    </span>
                  </div>
                  <h3 className="font-semibold text-on-surface">
                    {assignment.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {assignment.course} • {assignment.moduleTitle}
                  </p>
                  {assignment.attempts > 0 && (
                    <p className="text-xs font-medium text-on-surface-variant">
                      {assignment.attempts}{" "}
                      {assignment.attempts === 1 ? "attempt" : "attempts"} so far
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center">
                  {assignment.grade && (
                    <span className="text-xl font-bold text-secondary">
                      {assignment.grade}
                    </span>
                  )}
                  <Link
                    href={`/learner/courses/${assignment.courseId}/learn?lesson=${assignment.lessonId}`}
                    className={cn(
                      "inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors",
                      assignment.status === "pending"
                        ? "bg-primary text-on-primary hover:bg-primary-container"
                        : "border border-primary text-primary hover:bg-primary/4",
                    )}
                  >
                    {assignment.status === "pending"
                      ? "Start Quiz"
                      : "Retake Quiz"}
                  </Link>
                </div>
              </LearnerCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
