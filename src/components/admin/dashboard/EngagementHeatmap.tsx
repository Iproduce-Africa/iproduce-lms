import { AdminCard } from "@/components/admin/AdminCard";
import { EngagementHeatmapChart } from "@/components/admin/dashboard/EngagementHeatmapChart";
import type { EngagementHeatmapCell } from "@/lib/admin/engagement-heatmap-data";

export function EngagementHeatmap({
  cells,
}: {
  cells: EngagementHeatmapCell[];
}) {
  return (
    <AdminCard className="overflow-hidden">
      <div className="border-b border-card-border px-6 py-4">
        <h2 className="text-base font-semibold text-on-surface">
          Hourly Learner Engagement Heatmap
        </h2>
      </div>

      <div className="px-6 py-5">
        <EngagementHeatmapChart cells={cells} />
      </div>
    </AdminCard>
  );
}
