import type { Metadata } from "next";
import { AdminAnalyticsPageContent } from "@/components/admin/analytics/AdminAnalyticsPageContent";
import { fetchCreatorAnalyticsData } from "@/lib/admin/analytics-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Analytics | iProduce Creator",
};

export default async function CreatorAnalyticsPage() {
  const supabase = await createClient();
  const initialData = await fetchCreatorAnalyticsData(supabase, "30d");

  return (
    <AdminAnalyticsPageContent
      initialData={initialData}
      title="Your course performance"
      description="Enrollments, completions, and revenue for the courses you created."
      coursesHref="/creator/courses"
      scope="creator"
    />
  );
}
