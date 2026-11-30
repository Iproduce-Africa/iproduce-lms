"use client";

import { useMemo, useState } from "react";
import {
  engagementHeatmapDays,
  engagementHeatmapHours,
  formatEngagementHeatmapTooltip,
  getEngagementHeatmapColor,
  type EngagementHeatmapCell,
} from "@/lib/admin/engagement-heatmap-data";
import { cn } from "@/lib/cn";

export function EngagementHeatmapChart({
  cells,
}: {
  cells: EngagementHeatmapCell[];
}) {
  const [activeCell, setActiveCell] = useState<EngagementHeatmapCell | null>(
    null,
  );

  const cellsByDay = useMemo(() => {
    const map = new Map<number, EngagementHeatmapCell[]>();
    for (const cell of cells) {
      const row = map.get(cell.dayIndex) ?? [];
      row.push(cell);
      map.set(cell.dayIndex, row);
    }
    return map;
  }, [cells]);

  return (
    <div className="relative">
      <p
        className="mb-3 min-h-5 text-center text-xs font-medium text-primary"
        aria-live="polite"
      >
        {activeCell ? formatEngagementHeatmapTooltip(activeCell) : "\u00a0"}
      </p>

      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: `2.5rem repeat(${engagementHeatmapHours.length}, minmax(0, 1fr))`,
        }}
      >
        <div />
        {engagementHeatmapHours.map((hour) => (
          <div
            key={hour}
            className="pb-1 text-center text-[10px] font-medium text-outline"
          >
            {hour}
          </div>
        ))}

        {engagementHeatmapDays.map((day, dayIndex) => {
          const rowCells = cellsByDay.get(dayIndex) ?? [];
          return (
            <div key={day} className="contents">
              <div className="flex items-center pr-2 text-xs font-medium text-on-surface-variant">
                {day}
              </div>
              {rowCells.map((cell) => (
                <button
                  key={cell.id}
                  type="button"
                  className={cn(
                    "aspect-square w-full min-w-0 rounded-[4px] transition-transform hover:scale-105 hover:ring-2 hover:ring-primary/30 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-secondary",
                    activeCell?.id === cell.id && "ring-2 ring-primary",
                  )}
                  style={{ backgroundColor: getEngagementHeatmapColor(cell.value) }}
                  aria-label={formatEngagementHeatmapTooltip(cell)}
                  onBlur={() => setActiveCell(null)}
                  onFocus={() => setActiveCell(cell)}
                  onMouseEnter={() => setActiveCell(cell)}
                  onMouseLeave={() => setActiveCell(null)}
                />
              ))}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        <span className="text-[10px] text-outline">Low</span>
        <div className="flex h-2 w-28 overflow-hidden rounded-full">
          {[8, 22, 38, 52, 66, 82, 96].map((value) => (
            <div
              key={value}
              className="h-full flex-1"
              style={{ backgroundColor: getEngagementHeatmapColor(value) }}
            />
          ))}
        </div>
        <span className="text-[10px] text-outline">High</span>
      </div>
    </div>
  );
}
