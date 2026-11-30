import { AdminOverviewHeader } from "@/components/admin/dashboard/AdminOverviewHeader";
import { AdminDesktopStats } from "@/components/admin/dashboard/AdminDesktopStats";
import { AdminSidebarWidgets } from "@/components/admin/dashboard/AdminSidebarWidgets";
import { EngagementHeatmap } from "@/components/admin/dashboard/EngagementHeatmap";
import { RecentCourseUploads } from "@/components/admin/dashboard/RecentCourseUploads";
import type { AdminDashboardData } from "@/lib/admin/dashboard-data";

export function AdminDashboardDesktop({ data }: { data: AdminDashboardData }) {
  return (
    <div className="p-6">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6">
        <AdminOverviewHeader />
        <AdminDesktopStats stats={data.stats} />
        <RecentCourseUploads courses={data.recentCourses} />

        <div className="flex items-start gap-6">
          <div className="min-w-0 flex-1">
            <EngagementHeatmap cells={data.heatmapCells} />
          </div>
          <aside className="hidden w-[min(100%,18rem)] shrink-0 xl:block xl:w-80">
            <AdminSidebarWidgets />
          </aside>
        </div>
      </div>
    </div>
  );
}
