import type { Metadata } from "next";
import { ManagementPageContent } from "@/components/admin/management/ManagementPageContent";
import { fetchAdministrators } from "@/lib/admin/admin-management-data";
import { fetchUserManagementData } from "@/lib/admin/user-management-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Management | iProduce Admin",
};

export default async function AdminManagementHubPage() {
  const supabase = await createClient();
  const [users, admins] = await Promise.all([
    fetchUserManagementData(supabase),
    fetchAdministrators(supabase),
  ]);

  return <ManagementPageContent users={users} admins={admins} />;
}
