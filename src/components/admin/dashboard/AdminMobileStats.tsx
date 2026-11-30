import {
  TrendUpIcon,
  TrophyIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { ActiveLearnerIcon } from "@/components/icons/admin";
import { AdminCard } from "@/components/admin/AdminCard";
import { ProgressBar } from "@/components/learner/LearnerCard";
import type { AdminDashboardStats } from "@/lib/admin/dashboard-data";
import { cn } from "@/lib/cn";

const statIcons = {
  users: UsersIcon,
  learners: ActiveLearnerIcon,
  trophy: TrophyIcon,
} as const;

const accentStyles = {
  green: "bg-secondary",
  gold: "bg-tertiary-container",
} as const;

const iconColorStyles = {
  green: "text-secondary",
  gold: "text-tertiary-container",
} as const;

interface MobileStatEntry {
  id: string;
  label: string;
  value: string;
  change?: string;
  progress?: number;
  accent: keyof typeof accentStyles;
  icon: keyof typeof statIcons;
}

export function AdminMobileStats({ stats }: { stats: AdminDashboardStats }) {
  const entries: MobileStatEntry[] = [
    {
      id: "users",
      label: "Total Users",
      value: stats.totalUsers.value,
      change: stats.totalUsers.change,
      accent: "green",
      icon: "users",
    },
    {
      id: "learners",
      label: "Active Learners",
      value: stats.activeLearners.value,
      change: stats.activeLearners.change,
      accent: "green",
      icon: "learners",
    },
    {
      id: "completion",
      label: "Completion Rate",
      value: stats.completion.value,
      progress: stats.completion.progress,
      accent: "gold",
      icon: "trophy",
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      {entries.map((stat) => {
        const Icon = statIcons[stat.icon];
        const hasTrend = stat.change !== undefined;

        return (
          <AdminCard key={stat.id} className="overflow-hidden">
            <div className="flex">
              <div
                className={cn("w-1 shrink-0", accentStyles[stat.accent])}
                aria-hidden
              />
              <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[10px] font-semibold tracking-wider text-outline uppercase">
                    {stat.label}
                  </p>
                  <Icon
                    className={cn("size-5 shrink-0", iconColorStyles[stat.accent])}
                  />
                </div>

                {hasTrend ? (
                  <>
                    <p className="text-2xl font-bold tracking-tight text-on-surface">
                      {stat.value}
                    </p>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-secondary">
                      <span>{stat.change}</span>
                      <TrendUpIcon className="size-4" />
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-4">
                    <p className="shrink-0 text-2xl font-bold tracking-tight text-on-surface">
                      {stat.value}
                    </p>
                    {stat.progress !== undefined && (
                      <ProgressBar
                        value={stat.progress}
                        variant="gold"
                        className="min-w-0 flex-1"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </AdminCard>
        );
      })}
    </div>
  );
}
