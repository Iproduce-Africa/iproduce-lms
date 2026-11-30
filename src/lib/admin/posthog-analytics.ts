import "server-only";

import type { AnalyticsTimeRange } from "@/lib/admin/analytics-data";

export interface PostHogAnalyticsData {
  configured: boolean;
  summary: {
    visitors: number;
    sessions: number;
    pageviews: number;
    clicks: number;
    conversions: number;
    conversionRate: number;
  };
  trend: Array<{
    date: string;
    pageviews: number;
    clicks: number;
    conversions: number;
  }>;
  topPages: Array<{ path: string; views: number }>;
  topActions: Array<{ event: string; count: number }>;
  funnel: Array<{ step: string; count: number }>;
  locations: Array<{
    country: string;
    region: string;
    city: string;
    activities: number;
  }>;
}

const daysByRange: Record<AnalyticsTimeRange, number> = {
  "30d": 30,
  quarterly: 90,
  annual: 365,
};

const conversionEvents = [
  "auth_signup_completed",
  "course_enrolled",
  "purchase_completed",
  "course_completed",
  "creator_verification_submitted",
  "course_published",
];

interface HogQLResponse {
  results?: unknown[][];
}

async function queryPostHog(query: string, name: string) {
  const key = process.env.POSTHOG_PERSONAL_API_KEY!;
  const projectId = process.env.POSTHOG_PROJECT_ID!;
  const host = process.env.POSTHOG_API_HOST ?? "https://us.posthog.com";
  const response = await fetch(`${host}/api/projects/${projectId}/query/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: { kind: "HogQLQuery", query, name },
    }),
    cache: "no-store",
  });
  const body = (await response.json().catch(() => null)) as
    | (HogQLResponse & { detail?: string })
    | null;
  if (!response.ok) {
    throw new Error(body?.detail ?? `PostHog query failed (${response.status})`);
  }
  return body?.results ?? [];
}

const numberAt = (row: unknown[] | undefined, index: number) =>
  Number(row?.[index] ?? 0);
const stringAt = (row: unknown[], index: number, fallback = "Unknown") =>
  typeof row[index] === "string" && row[index] ? String(row[index]) : fallback;

export async function fetchPostHogAnalytics(
  range: AnalyticsTimeRange,
): Promise<PostHogAnalyticsData> {
  if (
    !process.env.POSTHOG_PERSONAL_API_KEY ||
    !process.env.POSTHOG_PROJECT_ID
  ) {
    return {
      configured: false,
      summary: {
        visitors: 0,
        sessions: 0,
        pageviews: 0,
        clicks: 0,
        conversions: 0,
        conversionRate: 0,
      },
      trend: [],
      topPages: [],
      topActions: [],
      funnel: [],
      locations: [],
    };
  }

  const days = daysByRange[range];
  const since = `timestamp >= now() - INTERVAL ${days} DAY`;
  const conversionList = conversionEvents.map((event) => `'${event}'`).join(",");

  const [summaryRows, trendRows, pageRows, actionRows, funnelRows, locationRows] =
    await Promise.all([
      queryPostHog(
        `SELECT uniq(distinct_id), uniq(properties.$session_id), countIf(event = '$pageview'), countIf(event = '$autocapture'), countIf(event IN (${conversionList})) FROM events WHERE ${since}`,
        "iProduce analytics summary",
      ),
      queryPostHog(
        `SELECT toDate(timestamp), countIf(event = '$pageview'), countIf(event = '$autocapture'), countIf(event IN (${conversionList})) FROM events WHERE ${since} GROUP BY toDate(timestamp) ORDER BY toDate(timestamp)`,
        "iProduce activity trend",
      ),
      queryPostHog(
        `SELECT coalesce(properties.$pathname, '/'), count() FROM events WHERE ${since} AND event = '$pageview' GROUP BY properties.$pathname ORDER BY count() DESC LIMIT 8`,
        "iProduce top pages",
      ),
      queryPostHog(
        `SELECT event, count() FROM events WHERE ${since} AND event != '$pageview' GROUP BY event ORDER BY count() DESC LIMIT 8`,
        "iProduce top actions",
      ),
      queryPostHog(
        `SELECT event, uniq(distinct_id) FROM events WHERE ${since} AND event IN ('auth_signup_completed','course_enrolled','purchase_completed','course_completed') GROUP BY event`,
        "iProduce conversion funnel",
      ),
      queryPostHog(
        `SELECT coalesce(properties.$geoip_country_name, 'Unknown'), coalesce(properties.$geoip_subdivision_1_name, 'Unknown'), coalesce(properties.$geoip_city_name, 'Unknown'), count() FROM events WHERE ${since} GROUP BY properties.$geoip_country_name, properties.$geoip_subdivision_1_name, properties.$geoip_city_name ORDER BY count() DESC LIMIT 25`,
        "iProduce aggregate activity locations",
      ),
    ]);

  const summaryRow = summaryRows[0];
  const visitors = numberAt(summaryRow, 0);
  const conversions = numberAt(summaryRow, 4);
  const funnelCounts = new Map(
    funnelRows.map((row) => [stringAt(row, 0), numberAt(row, 1)]),
  );

  return {
    configured: true,
    summary: {
      visitors,
      sessions: numberAt(summaryRow, 1),
      pageviews: numberAt(summaryRow, 2),
      clicks: numberAt(summaryRow, 3),
      conversions,
      conversionRate: visitors > 0 ? (conversions / visitors) * 100 : 0,
    },
    trend: trendRows.map((row) => ({
      date: stringAt(row, 0, ""),
      pageviews: numberAt(row, 1),
      clicks: numberAt(row, 2),
      conversions: numberAt(row, 3),
    })),
    topPages: pageRows.map((row) => ({
      path: stringAt(row, 0, "/"),
      views: numberAt(row, 1),
    })),
    topActions: actionRows.map((row) => ({
      event: stringAt(row, 0),
      count: numberAt(row, 1),
    })),
    funnel: [
      ["Signed up", "auth_signup_completed"],
      ["Enrolled", "course_enrolled"],
      ["Purchased", "purchase_completed"],
      ["Completed course", "course_completed"],
    ].map(([step, event]) => ({
      step,
      count: funnelCounts.get(event) ?? 0,
    })),
    locations: locationRows.map((row) => ({
      country: stringAt(row, 0),
      region: stringAt(row, 1),
      city: stringAt(row, 2),
      activities: numberAt(row, 3),
    })),
  };
}
