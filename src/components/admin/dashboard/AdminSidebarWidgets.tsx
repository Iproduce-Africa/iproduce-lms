import { AdminCard } from "@/components/admin/AdminCard";
import { platformHealth } from "@/lib/admin/mock-data";
import { cn } from "@/lib/cn";

const healthStatusStyles = {
  operational: "bg-secondary",
  warning: "bg-tertiary-container",
} as const;

export function AdminSidebarWidgets() {
  return (
    <AdminCard className="p-5">
      <h2 className="mb-4 text-[10px] font-bold tracking-wider text-outline uppercase">
        Platform Health
      </h2>
      <div className="flex flex-col gap-3.5">
        {platformHealth.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="text-on-surface-variant">{item.label}</span>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  healthStatusStyles[item.status],
                )}
              />
              <span className="font-medium text-on-surface">
                {item.status === "operational" ? "Operational" : "High Load"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </AdminCard>
  );
}
