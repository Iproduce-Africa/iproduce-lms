import type { Metadata } from "next";
import { AdminCreatorsPageContent } from "@/components/admin/creators/AdminCreatorsPageContent";
import { getManagedCreators } from "@/lib/admin/creators-data";
import { requireAdminPermission } from "@/lib/auth/guards-server";

export const metadata: Metadata = {
  title: "Creators | iProduce Admin",
};

export default async function AdminCreatorsPage() {
  await requireAdminPermission("creators");
  const creators = await getManagedCreators();
  return <AdminCreatorsPageContent initialCreators={creators} />;
}
