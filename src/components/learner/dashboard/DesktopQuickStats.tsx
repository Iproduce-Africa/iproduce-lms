import { StreakIcon, TrophyIcon } from "@/components/icons/learner";
import { LearnerCard } from "@/components/learner/LearnerCard";
import type { DashboardStats } from "@/lib/learner/server/dashboard-server";

export function DesktopQuickStats({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <LearnerCard interactive className="flex flex-col items-center gap-2 p-5 text-center">
        <TrophyIcon className="size-6 text-tertiary-container" />
        <p className="text-2xl font-bold text-on-surface">
          {stats.completedCourses}
        </p>
        <p className="text-[10px] font-semibold tracking-wider text-outline uppercase">
          Completed
        </p>
      </LearnerCard>
      <LearnerCard interactive className="flex flex-col items-center gap-2 p-5 text-center">
        <StreakIcon className="size-6 text-secondary" />
        <p className="text-2xl font-bold text-on-surface">{stats.streakDays}d</p>
        <p className="text-[10px] font-semibold tracking-wider text-outline uppercase">
          Streak
        </p>
      </LearnerCard>
    </div>
  );
}
