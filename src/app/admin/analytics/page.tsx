import type { Metadata } from "next";
import { AdminAnalyticsPageContent } from "@/components/admin/analytics/AdminAnalyticsPageContent";
import { fetchAnalyticsData } from "@/lib/admin/analytics-data";
import { createClient } from "@/lib/supabase/server";
import { requireAdminPermission } from "@/lib/auth/guards-server";

export const metadata: Metadata = {
  title: "Analytics | iProduce Admin",
};

export default async function AdminAnalyticsPage() {
  await requireAdminPermission("analytics");
  const supabase = await createClient();
  const initialData = await fetchAnalyticsData(supabase, "30d");

  return <AdminAnalyticsPageContent initialData={initialData} />;
}
