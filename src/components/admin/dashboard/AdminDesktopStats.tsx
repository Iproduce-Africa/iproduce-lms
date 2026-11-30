import type { ReactNode } from "react";
import { TrendUpIcon, UsersIcon } from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import type { AdminDashboardStats } from "@/lib/admin/dashboard-data";

function StatIconBox({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-10 items-center justify-center rounded-xl bg-secondary-container/40 text-secondary">
      {children}
    </span>
  );
}

function TrendBadge({
  change,
  changeLabel,
}: {
  change: string;
  changeLabel?: string;
}) {
  return (
    <span className="text-xs font-semibold text-secondary">
      {change}
      {changeLabel && (
        <span className="font-medium text-outline"> {changeLabel}</span>
      )}
    </span>
  );
}

export function AdminDesktopStats({ stats }: { stats: AdminDashboardStats }) {
  const { totalUsers, activeLearners, completion } = stats;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <AdminCard className="flex flex-col gap-4 p-5 lg:col-span-1">
        <div className="flex items-start justify-between gap-3">
          <StatIconBox>
            <UsersIcon className="size-5" />
          </StatIconBox>
          <TrendBadge change={totalUsers.change} changeLabel="vs LW" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-[11px] font-semibold tracking-wider text-outline uppercase">
            Total Users
          </p>
          <p className="text-3xl font-bold tracking-tight text-on-surface">
            {totalUsers.value}
          </p>
        </div>
      </AdminCard>

      <AdminCard className="flex flex-col gap-4 p-5 lg:col-span-1">
        <div className="flex items-start justify-between gap-3">
          <StatIconBox>
            <TrendUpIcon className="size-5" />
          </StatIconBox>
          <TrendBadge change={activeLearners.change} />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-[11px] font-semibold tracking-wider text-outline uppercase">
            Active Learners
          </p>
          <p className="text-3xl font-bold tracking-tight text-on-surface">
            {activeLearners.value}
          </p>
        </div>
      </AdminCard>

      <AdminCard className="flex flex-col justify-between gap-5 border-0 bg-gradient-to-br from-primary via-[#1a4f16] to-primary-container p-5 text-on-primary shadow-card sm:col-span-2 lg:col-span-2">
        <div className="flex flex-col gap-1">
          <p className="text-[11px] font-semibold tracking-wider text-on-primary/70 uppercase">
            Course Completion Rate
          </p>
          <p className="text-3xl font-bold tracking-tight">{completion.value}</p>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-on-primary/70">Platform Health</span>
            <span className="font-semibold">{completion.healthStatus}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-black/15">
            <div
              className="h-full rounded-full bg-secondary-container"
              style={{ width: `${completion.healthProgress}%` }}
            />
          </div>
        </div>
      </AdminCard>
    </div>
  );
}
