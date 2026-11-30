import type { Metadata } from "next";
import { CreatorDashboardPageContent } from "@/components/creator/CreatorDashboardPageContent";
import { getCreatorDashboardData } from "@/lib/creator/dashboard-server";

export const metadata: Metadata = {
  title: "Creator Dashboard | iProduce",
  description: "Overview of your courses and learners",
};

export default async function CreatorDashboardPage() {
  const data = await getCreatorDashboardData();
  return <CreatorDashboardPageContent data={data} />;
}
