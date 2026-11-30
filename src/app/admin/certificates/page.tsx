import type { Metadata } from "next";
import { AdminCertificatesPageContent } from "@/components/admin/certificates/AdminCertificatesPageContent";
import { fetchAdminCertificatesData } from "@/lib/admin/certificates-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Certificates | iProduce Admin",
};

export default async function AdminCertificatesPage() {
  const supabase = await createClient();
  const data = await fetchAdminCertificatesData(supabase);

  return <AdminCertificatesPageContent data={data} />;
}
