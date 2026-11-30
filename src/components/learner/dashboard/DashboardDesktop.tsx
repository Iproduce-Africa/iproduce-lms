import { ContinueLearningCard } from "@/components/learner/dashboard/ContinueLearningCard";
import { DesktopQuickStats } from "@/components/learner/dashboard/DesktopQuickStats";
import { EnrolledCourses } from "@/components/learner/dashboard/EnrolledCourses";
import { LearningActivity } from "@/components/learner/dashboard/LearningActivity";
import { UpcomingTasks } from "@/components/learner/dashboard/UpcomingTasks";
import { WelcomeSection } from "@/components/learner/dashboard/WelcomeSection";
import type { LearnerDashboardData } from "@/lib/learner/server/dashboard-server";

export function DashboardDesktop({ data }: { data: LearnerDashboardData }) {
  return (
    <div className="p-6">
      <div className="mx-auto flex max-w-[1400px] gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <WelcomeSection
            subtitle={
              data.courses.length > 0
                ? `You're making great progress. ${
                    data.courses.filter((c) => c.status === "In Progress").length
                  } course${
                    data.courses.filter((c) => c.status === "In Progress")
                      .length === 1
                      ? ""
                      : "s"
                  } in progress.`
                : "Pick your first course and start learning today."
            }
          />
          <ContinueLearningCard course={data.continueLearning} />
          <EnrolledCourses courses={data.courses.slice(0, 4)} />
        </div>
        <aside className="hidden w-72 shrink-0 flex-col gap-4 lg:flex">
          <UpcomingTasks tasks={data.tasks} />
          <LearningActivity activity={data.activity} />
          <DesktopQuickStats stats={data.stats} />
        </aside>
      </div>
    </div>
  );
}
