import type { Metadata } from "next";
import { UserManagementPageContent } from "@/components/admin/user-management/UserManagementPageContent";
import { fetchUserManagementData } from "@/lib/admin/user-management-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "User Management | iProduce Admin",
};

export default async function UserManagementPage() {
  const supabase = await createClient();
  const data = await fetchUserManagementData(supabase);

  return <UserManagementPageContent data={data} />;
}
