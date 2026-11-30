import type { Metadata } from "next";
import { AdminManagementPageContent } from "@/components/admin/admin-management/AdminManagementPageContent";
import { fetchAdministrators } from "@/lib/admin/admin-management-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Management | iProduce Admin",
};

export default async function AdminManagementPage() {
  const supabase = await createClient();
  const data = await fetchAdministrators(supabase);

  return <AdminManagementPageContent data={data} />;
}
