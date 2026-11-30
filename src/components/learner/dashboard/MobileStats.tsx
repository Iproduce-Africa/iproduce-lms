import {
  CertificatesIcon,
  StopwatchIcon,
  StreakIcon,
  TrophyIcon,
} from "@/components/icons/learner";
import { LearnerCard } from "@/components/learner/LearnerCard";
import type { DashboardStats } from "@/lib/learner/server/dashboard-server";

export function MobileStats({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <LearnerCard interactive className="flex flex-col gap-2 p-4">
        <StopwatchIcon className="size-5 text-secondary" />
        <p className="text-2xl font-bold text-on-surface">
          {stats.hoursLearned}
        </p>
        <p className="text-xs text-on-surface-variant">Hours Learned</p>
      </LearnerCard>
      <LearnerCard interactive className="flex flex-col gap-2 p-4">
        <StreakIcon className="size-5 text-secondary" />
        <p className="text-2xl font-bold text-on-surface">
          {stats.streakDays}d
        </p>
        <p className="text-xs text-on-surface-variant">Day Streak</p>
      </LearnerCard>
      <LearnerCard interactive className="flex flex-col gap-2 p-4">
        <TrophyIcon className="size-5 text-tertiary-container" />
        <p className="text-2xl font-bold text-on-surface">
          {stats.completedCourses}
        </p>
        <p className="text-xs text-on-surface-variant">Completed</p>
      </LearnerCard>
      <LearnerCard interactive className="flex flex-col gap-2 p-4">
        <CertificatesIcon className="size-5 text-tertiary-container" />
        <p className="text-2xl font-bold text-on-surface">
          {stats.certificates}
        </p>
        <p className="text-xs text-on-surface-variant">Certificates</p>
      </LearnerCard>
    </div>
  );
}
