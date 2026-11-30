import type { Metadata } from "next";
import { DashboardDesktop } from "@/components/learner/dashboard/DashboardDesktop";
import { DashboardMobile } from "@/components/learner/dashboard/DashboardMobile";
import { getLearnerDashboardData } from "@/lib/learner/server/dashboard-server";

export const metadata: Metadata = {
  title: "Dashboard | iProduce",
  description: "Your learning dashboard",
};

export default async function LearnerDashboardPage() {
  const data = await getLearnerDashboardData();

  return (
    <>
      <div className="hidden lg:block">
        <DashboardDesktop data={data} />
      </div>
      <div className="lg:hidden">
        <DashboardMobile data={data} />
      </div>
    </>
  );
}
