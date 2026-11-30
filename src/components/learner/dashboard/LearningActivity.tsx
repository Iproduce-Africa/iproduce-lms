import { LearnerCard } from "@/components/learner/LearnerCard";
import { LearningActivityChart } from "@/components/learner/dashboard/LearningActivityChart";
import type { DashboardActivity } from "@/lib/learner/server/dashboard-server";

export function LearningActivity({ activity }: { activity: DashboardActivity }) {
  return (
    <LearnerCard interactive className="p-5">
      <h2 className="mb-2 text-base font-semibold text-primary">
        Learning Activity
      </h2>
      <LearningActivityChart activity={activity} />
      <div className="flex items-center justify-between border-t border-card-border pt-4">
        <p className="text-sm text-on-surface-variant">
          Sessions this week:{" "}
          <span className="font-semibold text-on-surface">
            {activity.totalSessions}
          </span>
        </p>
        <span className="rounded-full bg-secondary-container px-2.5 py-1 text-xs font-semibold text-secondary">
          {activity.changePercent >= 0 ? "+" : ""}
          {activity.changePercent}%
        </span>
      </div>
    </LearnerCard>
  );
}
