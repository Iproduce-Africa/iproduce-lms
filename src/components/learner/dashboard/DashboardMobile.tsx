import { MobileActiveCourse } from "@/components/learner/dashboard/MobileActiveCourse";
import { MobileMyCourses } from "@/components/learner/dashboard/MobileMyCourses";
import { MobileStats } from "@/components/learner/dashboard/MobileStats";
import { WelcomeSection } from "@/components/learner/dashboard/WelcomeSection";
import type { LearnerDashboardData } from "@/lib/learner/server/dashboard-server";

export function DashboardMobile({ data }: { data: LearnerDashboardData }) {
  return (
    <div className="flex flex-col gap-5 p-4">
      <WelcomeSection variant="mobile" />
      <MobileActiveCourse course={data.continueLearning} />
      <MobileMyCourses courses={data.courses} />
      <MobileStats stats={data.stats} />
    </div>
  );
}
