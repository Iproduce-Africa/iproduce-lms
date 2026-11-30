import Link from "next/link";
import { LearnerCard } from "@/components/learner/LearnerCard";
import type { DashboardTask } from "@/lib/learner/server/dashboard-server";
import { cn } from "@/lib/cn";

export function UpcomingTasks({ tasks }: { tasks: DashboardTask[] }) {
  return (
    <LearnerCard className="p-5">
      <h2 className="mb-4 text-base font-semibold text-primary">
        Up Next
      </h2>
      {tasks.length === 0 ? (
        <p className="text-sm text-on-surface-variant">
          You&apos;re all caught up. Browse the catalog to keep learning.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <li key={task.id}>
              <Link
                href={task.href}
                className={cn(
                  "block rounded-xl border border-card-border border-l-4 bg-surface-container-low p-4 transition-colors duration-300 hover:bg-surface-container",
                  task.accent,
                )}
              >
                <p className="text-sm font-semibold text-on-surface">{task.title}</p>
                <p className="mt-1 text-xs text-on-surface-variant">{task.due}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </LearnerCard>
  );
}
