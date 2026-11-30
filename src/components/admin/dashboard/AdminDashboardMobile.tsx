import { AdminOverviewHeader } from "@/components/admin/dashboard/AdminOverviewHeader";
import { AdminMobileStats } from "@/components/admin/dashboard/AdminMobileStats";
import { AdminMobileRecentUploads } from "@/components/admin/dashboard/AdminMobileRecentUploads";
import type { AdminDashboardData } from "@/lib/admin/dashboard-data";

export function AdminDashboardMobile({ data }: { data: AdminDashboardData }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="bg-gradient-to-b from-surface-container-high/60 to-transparent">
        <div className="flex flex-col gap-5 p-4">
          <AdminOverviewHeader variant="mobile" />
          <AdminMobileStats stats={data.stats} />
        </div>
      </div>

      <div className="flex flex-col gap-5 p-4 pt-0">
        <AdminMobileRecentUploads uploads={data.mobileUploads} />
      </div>
    </div>
  );
}
