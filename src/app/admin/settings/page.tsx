import type { Metadata } from "next";
import { AdminSettingsPageContent } from "@/components/admin/settings/AdminSettingsPageContent";
import { fetchAdminSettingsData } from "@/lib/admin/settings-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Settings | iProduce Admin",
};

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const data = await fetchAdminSettingsData(supabase);

  return <AdminSettingsPageContent data={data} />;
}
