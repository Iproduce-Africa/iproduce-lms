export const engagementHeatmapHours = [
  "12a",
  "2a",
  "4a",
  "6a",
  "8a",
  "10a",
  "12p",
  "2p",
  "4p",
  "6p",
  "8p",
  "10p",
] as const;

export const engagementHeatmapDays = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

export interface EngagementHeatmapCell {
  id: string;
  day: (typeof engagementHeatmapDays)[number];
  dayIndex: number;
  hour: (typeof engagementHeatmapHours)[number];
  hourIndex: number;
  /** Engagement intensity from 0–100. */
  value: number;
}

export interface EngagementHeatmapEntry {
  day_index: number;
  hour_index: number;
  value: number;
}

/**
 * Builds the full 7×12 cell grid from sparse aggregate rows (as returned by
 * the `admin_engagement_heatmap` RPC). Missing buckets render as 0.
 */
export function buildEngagementHeatmapCells(
  entries: EngagementHeatmapEntry[],
): EngagementHeatmapCell[] {
  const valueByBucket = new Map<string, number>();
  for (const entry of entries) {
    valueByBucket.set(`${entry.day_index}-${entry.hour_index}`, entry.value);
  }

  return engagementHeatmapDays.flatMap((day, dayIndex) =>
    engagementHeatmapHours.map((hour, hourIndex) => ({
      id: `${dayIndex}-${hourIndex}`,
      day,
      dayIndex,
      hour,
      hourIndex,
      value: valueByBucket.get(`${dayIndex}-${hourIndex}`) ?? 0,
    })),
  );
}

const heatmapColorStops = [
  { threshold: 0, color: "#f3f4f3" },
  { threshold: 15, color: "#e3f5e0" },
  { threshold: 30, color: "#c8efc4" },
  { threshold: 45, color: "#91f78e" },
  { threshold: 60, color: "#3cb848" },
  { threshold: 75, color: "#006e1c" },
  { threshold: 90, color: "#154212" },
] as const;

export function getEngagementHeatmapColor(value: number): string {
  let color: string = heatmapColorStops[0].color;
  for (const stop of heatmapColorStops) {
    if (value >= stop.threshold) color = stop.color;
  }
  return color;
}

const hourLabels: Record<(typeof engagementHeatmapHours)[number], string> = {
  "12a": "12:00 AM",
  "2a": "2:00 AM",
  "4a": "4:00 AM",
  "6a": "6:00 AM",
  "8a": "8:00 AM",
  "10a": "10:00 AM",
  "12p": "12:00 PM",
  "2p": "2:00 PM",
  "4p": "4:00 PM",
  "6p": "6:00 PM",
  "8p": "8:00 PM",
  "10p": "10:00 PM",
};

const dayLabels: Record<(typeof engagementHeatmapDays)[number], string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

export function formatEngagementHeatmapTooltip(cell: EngagementHeatmapCell) {
  return `${dayLabels[cell.day]}, ${hourLabels[cell.hour]}: ${cell.value}% active`;
}
