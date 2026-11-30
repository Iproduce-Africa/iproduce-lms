import type { Metadata } from "next";
import { MyCoursesPageContent } from "@/components/learner/my-courses/MyCoursesPageContent";
import { getLearnerDashboardData } from "@/lib/learner/server/dashboard-server";

export const metadata: Metadata = {
  title: "My Courses | iProduce",
  description: "View and manage your enrolled courses",
};

export default async function MyCoursesPage() {
  const data = await getLearnerDashboardData();

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-primary lg:text-3xl">
          My Courses
        </h1>
        <p className="text-sm text-on-surface-variant lg:text-base">
          Track your enrolled courses and continue where you left off.
        </p>
      </div>
      <MyCoursesPageContent courses={data.courses} />
    </div>
  );
}
