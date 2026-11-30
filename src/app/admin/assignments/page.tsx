import type { Metadata } from "next";
import { AdminAssignmentsPageContent } from "@/components/admin/assignments/AdminAssignmentsPageContent";
import { fetchAdminAssignments } from "@/lib/admin/assignments-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Assignments | iProduce Admin",
};

export default async function AdminAssignmentsPage() {
  const supabase = await createClient();
  const data = await fetchAdminAssignments(supabase);

  return <AdminAssignmentsPageContent data={data} />;
}
