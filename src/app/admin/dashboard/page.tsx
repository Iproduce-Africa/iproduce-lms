import type { Metadata } from "next";
import { AdminDashboardDesktop } from "@/components/admin/dashboard/AdminDashboardDesktop";
import { AdminDashboardMobile } from "@/components/admin/dashboard/AdminDashboardMobile";
import { getAdminDashboardData } from "@/lib/admin/dashboard-server";

export const metadata: Metadata = {
  title: "Admin Dashboard | iProduce",
  description: "Administrative overview for iProduce",
};

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData();

  return (
    <>
      <div className="hidden lg:block">
        <AdminDashboardDesktop data={data} />
      </div>
      <div className="lg:hidden">
        <AdminDashboardMobile data={data} />
      </div>
    </>
  );
}
