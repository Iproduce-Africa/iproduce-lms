import type { DashboardActivity } from "@/lib/learner/server/dashboard-server";

export interface LearningActivityBar {
  /** Unique key for Victory positioning (duplicate day initials break tooltips). */
  x: string;
  label: string;
  sessions: number;
  highlighted: boolean;
}

/** Shared chart data for web (Victory) and future Expo (victory-native). */
export function getLearningActivityChartData(
  activity: DashboardActivity,
): LearningActivityBar[] {
  const max = Math.max(...activity.sessions, 0);
  return activity.days.map((day, index) => ({
    x: `day-${index}`,
    label: day,
    sessions: activity.sessions[index] ?? 0,
    highlighted: max > 0 && activity.sessions[index] === max,
  }));
}

export function formatLearningActivityTooltip(bar: LearningActivityBar) {
  return `${bar.sessions} ${bar.sessions === 1 ? "session" : "sessions"}`;
}

export const learningActivityChartColors = {
  bar: "#91f78e",
  barHighlighted: "#006e1c",
  axis: "#72796e",
  grid: "#e8ebe8",
} as const;
