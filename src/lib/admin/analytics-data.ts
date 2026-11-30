import { format } from "date-fns";
import type { SupabaseClient } from "@supabase/supabase-js";
import { changeDirection, formatPercentChange } from "@/lib/admin/metrics";
import type { Database } from "@/lib/supabase/database.types";

export const analyticsTimeRanges = [
  { value: "30d", label: "Last 30 Days" },
  { value: "quarterly", label: "Quarterly" },
  { value: "annual", label: "Annual" },
] as const;

export type AnalyticsTimeRange = (typeof analyticsTimeRanges)[number]["value"];

const rangeDaysByValue: Record<AnalyticsTimeRange, number> = {
  "30d": 30,
  quarterly: 90,
  annual: 365,
};

export interface AnalyticsSummaryStat {
  id: string;
  label: string;
  value: string;
  change: string;
  direction: "up" | "down";
  icon: "wallet" | "users" | "certificate" | "chart";
  iconTone: "success" | "warning";
}

export interface EngagementTrendPoint {
  label: string;
  value: number;
}

export interface TopPerformingCourse {
  id: string;
  title: string;
  enrollments: number;
  max: number;
}

export interface RevenueStream {
  id: string;
  label: string;
  amount: string;
  share: number;
  tone: "success" | "warning";
}

export interface RevenueDonutSegment {
  id: string;
  value: number;
  color: string;
}

export type AnomalyLogStatus = "flagged" | "success";

export interface AnomalyLog {
  id: string;
  user: string;
  eventType: string;
  timestamp: string;
  status: AnomalyLogStatus;
}

export interface AnalyticsData {
  summaryStats: AnalyticsSummaryStat[];
  trendPoints: EngagementTrendPoint[];
  topCourses: TopPerformingCourse[];
  revenueStreams: RevenueStream[];
  donutSegments: RevenueDonutSegment[];
  logs: AnomalyLog[];
}

interface RawAnalyticsSummary {
  revenue: number;
  revenue_prev: number;
  active_learners: number;
  active_learners_prev: number;
  completions: number;
  completions_prev: number;
  avg_quiz_score: number;
  avg_quiz_score_prev: number;
  revenue_by_kind: Partial<
    Record<"subscription" | "course" | "certification", number>
  >;
}

function formatMoney(amount: number) {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function buildSummaryStats(raw: RawAnalyticsSummary): AnalyticsSummaryStat[] {
  const entries = [
    {
      id: "revenue",
      label: "Total Revenue",
      value: formatMoney(raw.revenue),
      current: raw.revenue,
      previous: raw.revenue_prev,
      icon: "wallet" as const,
    },
    {
      id: "learners",
      label: "Active Learners",
      value: raw.active_learners.toLocaleString(),
      current: raw.active_learners,
      previous: raw.active_learners_prev,
      icon: "users" as const,
    },
    {
      id: "completions",
      label: "Course Completions",
      value: raw.completions.toLocaleString(),
      current: raw.completions,
      previous: raw.completions_prev,
      icon: "certificate" as const,
    },
    {
      id: "quiz-score",
      label: "Avg. Quiz Score",
      value: `${raw.avg_quiz_score}%`,
      current: raw.avg_quiz_score,
      previous: raw.avg_quiz_score_prev,
      icon: "chart" as const,
    },
  ];

  return entries.map((entry) => {
    const direction = changeDirection(entry.current, entry.previous);
    return {
      id: entry.id,
      label: entry.label,
      value: entry.value,
      change: formatPercentChange(entry.current, entry.previous),
      direction,
      icon: entry.icon,
      iconTone: direction === "up" ? "success" : "warning",
    };
  });
}

const revenueStreamMeta = [
  { kind: "subscription", id: "subscriptions", label: "Subscriptions", tone: "success", color: "var(--color-primary)" },
  { kind: "course", id: "individual-courses", label: "Individual Courses", tone: "warning", color: "var(--color-tertiary-fixed-dim)" },
  { kind: "certification", id: "certifications", label: "Certifications", tone: "success", color: "var(--color-secondary-container)" },
] as const;

function buildRevenueBreakdown(raw: RawAnalyticsSummary) {
  const amounts = revenueStreamMeta.map(
    (meta) => raw.revenue_by_kind[meta.kind] ?? 0,
  );
  const total = amounts.reduce((sum, amount) => sum + amount, 0);

  const revenueStreams: RevenueStream[] = revenueStreamMeta.map(
    (meta, index) => ({
      id: meta.id,
      label: meta.label,
      amount: formatMoney(amounts[index]),
      share: total > 0 ? Math.round((amounts[index] / total) * 100) : 0,
      tone: meta.tone,
    }),
  );

  const donutSegments: RevenueDonutSegment[] = revenueStreamMeta.map(
    (meta, index) => ({
      id: meta.id,
      value: revenueStreams[index].share,
      color: meta.color,
    }),
  );

  return { revenueStreams, donutSegments };
}

/** Loads all analytics data for a time range (staff-gated RPCs + queries). */
export async function fetchAnalyticsData(
  supabase: SupabaseClient<Database>,
  range: AnalyticsTimeRange,
): Promise<AnalyticsData> {
  const rangeDays = rangeDaysByValue[range];

  const [summaryRes, trendRes, coursesRes, logsRes] = await Promise.all([
    supabase.rpc("admin_analytics_summary", { range_days: rangeDays }),
    supabase.rpc("admin_engagement_trend", { range_days: rangeDays }),
    supabase
      .from("courses")
      .select("id, title, enrollment_count")
      .eq("status", "published")
      .order("enrollment_count", { ascending: false })
      .limit(4),
    supabase
      .from("audit_logs")
      .select("id, user_label, event_type, status, created_at")
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const firstError =
    summaryRes.error ?? trendRes.error ?? coursesRes.error ?? logsRes.error;
  if (firstError) {
    throw new Error(
      `Failed to load analytics data: ${firstError.message}. ` +
        "Make sure the curriculum/management migration has been run.",
    );
  }

  const raw = summaryRes.data as unknown as RawAnalyticsSummary;
  const { revenueStreams, donutSegments } = buildRevenueBreakdown(raw);

  const maxEnrollment = Math.max(
    ...(coursesRes.data ?? []).map((course) => course.enrollment_count),
    1,
  );

  return {
    summaryStats: buildSummaryStats(raw),
    trendPoints: (trendRes.data ?? []).map((bucket) => ({
      label: format(new Date(bucket.bucket_start), "MMM dd").toUpperCase(),
      value: bucket.value,
    })),
    topCourses: (coursesRes.data ?? []).map((course) => ({
      id: course.id,
      title: course.title,
      enrollments: course.enrollment_count,
      max: maxEnrollment,
    })),
    revenueStreams,
    donutSegments,
    logs: (logsRes.data ?? []).map((log) => ({
      id: String(log.id),
      user: log.user_label,
      eventType: log.event_type,
      timestamp: format(new Date(log.created_at), "MMM d, yyyy - HH:mm"),
      status: (log.status as AnomalyLogStatus) ?? "success",
    })),
  };
}

/** Creator-scoped analytics (owned courses only). */
export async function fetchCreatorAnalyticsData(
  supabase: SupabaseClient<Database>,
  range: AnalyticsTimeRange,
): Promise<AnalyticsData> {
  const rangeDays = rangeDaysByValue[range];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("You need to be signed in.");
  }

  const [summaryRes, trendRes, coursesRes] = await Promise.all([
    supabase.rpc("creator_analytics_summary", { range_days: rangeDays }),
    supabase.rpc("creator_engagement_trend", { range_days: rangeDays }),
    supabase
      .from("courses")
      .select("id, title, enrollment_count")
      .eq("created_by", user.id)
      .eq("status", "published")
      .order("enrollment_count", { ascending: false })
      .limit(4),
  ]);

  const firstError = summaryRes.error ?? trendRes.error ?? coursesRes.error;
  if (firstError) {
    throw new Error(
      `Failed to load creator analytics: ${firstError.message}. ` +
        "Make sure the creator-role migration has been run.",
    );
  }

  const raw = summaryRes.data as unknown as RawAnalyticsSummary;
  const { revenueStreams, donutSegments } = buildRevenueBreakdown(raw);
  const maxEnrollment = Math.max(
    ...(coursesRes.data ?? []).map((course) => course.enrollment_count),
    1,
  );

  return {
    summaryStats: buildSummaryStats(raw),
    trendPoints: (trendRes.data ?? []).map((bucket) => ({
      label: format(new Date(bucket.bucket_start), "MMM dd").toUpperCase(),
      value: bucket.value,
    })),
    topCourses: (coursesRes.data ?? []).map((course) => ({
      id: course.id,
      title: course.title,
      enrollments: course.enrollment_count,
      max: maxEnrollment,
    })),
    revenueStreams,
    donutSegments,
    logs: [],
  };
}

export function getAnomalyStatusStyles(status: AnomalyLogStatus) {
  switch (status) {
    case "flagged":
      return {
        label: "FLAGGED",
        className: "bg-error-container text-on-error-container",
      };
    case "success":
      return {
        label: "SUCCESS",
        className: "bg-secondary-container text-on-secondary-container",
      };
  }
}

export function getRevenueShareLabel(share: number, tone: "success" | "warning") {
  return {
    text: `${share}% OF TOTAL`,
    className:
      tone === "success" ? "text-secondary" : "text-on-tertiary-container",
  };
}
