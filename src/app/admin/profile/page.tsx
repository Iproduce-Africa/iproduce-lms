import type { Metadata } from "next";
import { AdminProfilePageContent } from "@/components/admin/profile/AdminProfilePageContent";
import { fetchAdminProfileData } from "@/lib/admin/profile-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Profile | iProduce Admin",
  description: "Administrative impact and platform oversight",
};

export default async function AdminProfilePage() {
  const supabase = await createClient();
  const data = await fetchAdminProfileData(supabase);

  return <AdminProfilePageContent data={data} />;
}
