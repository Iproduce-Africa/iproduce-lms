"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EllipsisIcon, WalletIcon } from "@/components/icons/admin";
import {
  CertificatesIcon,
  ChartIcon,
  ChevronRightIcon,
  UsersIcon,
} from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import { FieldTabs } from "@/components/ui/FieldTabs";
import {
  analyticsTimeRanges,
  fetchAnalyticsData,
  fetchCreatorAnalyticsData,
  getAnomalyStatusStyles,
  getRevenueShareLabel,
  type AnalyticsData,
  type AnalyticsTimeRange,
  type AnomalyLog,
  type EngagementTrendPoint,
  type RevenueDonutSegment,
  type RevenueStream,
  type TopPerformingCourse,
} from "@/lib/admin/analytics-data";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";
import { PostHogAnalyticsTab } from "@/components/admin/analytics/PostHogAnalyticsTab";

const summaryIconMap = {
  wallet: WalletIcon,
  users: UsersIcon,
  certificate: CertificatesIcon,
  chart: ChartIcon,
} as const;

const summaryIconToneMap = {
  success: "bg-secondary-container/40 text-secondary",
  warning: "bg-tertiary-fixed/50 text-on-tertiary-container",
} as const;

/**
 * Range fetchers live in the client bundle and are picked by `scope`.
 * A Server Component cannot hand this component a function prop — React
 * refuses to serialize one across the boundary — so the page passes a
 * plain string instead.
 */
const rangeLoaders = {
  admin: fetchAnalyticsData,
  creator: fetchCreatorAnalyticsData,
} as const;

export type AnalyticsScope = keyof typeof rangeLoaders;

export function AdminAnalyticsPageContent({
  initialData,
  title = "Platform Performance Insights",
  description = "Real-time overview of your learning ecosystem's health and growth.",
  coursesHref = "/admin/courses",
  scope = "admin",
}: {
  initialData: AnalyticsData;
  title?: string;
  description?: string;
  coursesHref?: string;
  scope?: AnalyticsScope;
}) {
  const [timeRange, setTimeRange] = useState<AnalyticsTimeRange>("30d");
  const [data, setData] = useState(initialData);
  const [analyticsView, setAnalyticsView] = useState<"platform" | "posthog">(
    "platform",
  );

  function handleTimeRangeChange(next: AnalyticsTimeRange) {
    setTimeRange(next);
    void (async () => {
      try {
        setData(await rangeLoaders[scope](createClient(), next));
      } catch (error) {
        console.error("Failed to load analytics for range:", error);
      }
    })();
  }

  return (
    <div className="flex flex-col gap-6 p-4 lg:gap-8 lg:p-6">
      {scope === "admin" && (
        <FieldTabs
          value={analyticsView}
          onChange={setAnalyticsView}
          options={[
            { value: "platform", label: "Platform analytics" },
            { value: "posthog", label: "PostHog analytics" },
          ]}
          ariaLabel="Analytics source"
          className="w-full sm:w-fit"
        />
      )}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
            {title}
          </h1>
          <p className="max-w-2xl text-sm text-on-surface-variant md:text-base">
            {description}
          </p>
        </div>
        <FieldTabs
          value={timeRange}
          onChange={handleTimeRangeChange}
          options={[...analyticsTimeRanges]}
          ariaLabel="Analytics time range"
          className="w-full lg:min-w-[22rem] lg:w-auto"
        />
      </div>

      {analyticsView === "posthog" && scope === "admin" ? (
        <PostHogAnalyticsTab range={timeRange} />
      ) : (
        <>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.summaryStats.map((stat) => {
          const Icon = summaryIconMap[stat.icon];
          const isPositive = stat.direction === "up";

          return (
            <AdminCard key={stat.id} className="flex flex-col gap-4 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-xl",
                    summaryIconToneMap[stat.iconTone],
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <TrendChangeBadge
                  change={stat.change}
                  positive={isPositive}
                />
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-[11px] font-semibold tracking-wider text-outline uppercase">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
                  {stat.value}
                </p>
              </div>
            </AdminCard>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(16rem,1fr)]">
        <EngagementTrendsCard points={data.trendPoints} />
        <TopPerformingCoursesCard
          courses={data.topCourses}
          coursesHref={coursesHref}
        />
      </section>

      <RevenueBreakdownCard
        streams={data.revenueStreams}
        segments={data.donutSegments}
      />

      {data.logs.length > 0 ? (
        <AnomalousActivityLogsCard logs={data.logs} />
      ) : null}
        </>
      )}
    </div>
  );
}

function TrendChangeBadge({
  change,
  positive,
}: {
  change: string;
  positive: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-semibold",
        positive ? "text-secondary" : "text-error",
      )}
    >
      <svg
        className={cn("size-3.5", !positive && "rotate-180")}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {change}
    </span>
  );
}

function EngagementTrendsCard({ points }: { points: EngagementTrendPoint[] }) {
  return (
    <AdminCard className="flex flex-col gap-4 p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold text-primary">
            Engagement Trends
          </h2>
          <p className="text-sm text-on-surface-variant">
            Active learner activity vs. Session time
          </p>
        </div>
        <button
          type="button"
          className="flex size-8 items-center justify-center rounded-lg text-outline transition-colors hover:bg-surface-container-low hover:text-on-surface-variant"
          aria-label="Engagement trends options"
        >
          <EllipsisIcon className="size-5" />
        </button>
      </div>
      <EngagementTrendsChart points={points} />
    </AdminCard>
  );
}

function EngagementTrendsChart({ points }: { points: EngagementTrendPoint[] }) {
  const width = 640;
  const height = 220;
  const padding = { top: 16, right: 16, bottom: 36, left: 16 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxValue = Math.max(...points.map((point) => point.value), 0);
  const minValue = Math.min(...points.map((point) => point.value), 0);
  const valueRange = Math.max(maxValue - minValue, 1);

  const coordinates = points.map((point, index) => {
    const x =
      padding.left + (index / Math.max(points.length - 1, 1)) * chartWidth;
    const y =
      padding.top +
      chartHeight -
      ((point.value - minValue) / valueRange) * chartHeight;
    return { ...point, x, y };
  });

  const linePath = coordinates
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${coordinates[coordinates.length - 1]?.x ?? padding.left} ${padding.top + chartHeight} L ${coordinates[0]?.x ?? padding.left} ${padding.top + chartHeight} Z`;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Engagement trends line chart"
      >
        <defs>
          <linearGradient id="engagement-area-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-secondary-container)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--color-secondary-container)" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#engagement-area-fill)" />
        <path
          d={linePath}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coordinates.map((point) => (
          <circle
            key={point.label}
            cx={point.x}
            cy={point.y}
            r="4"
            fill="var(--color-primary)"
          />
        ))}
        {coordinates.map((point) => (
          <text
            key={`${point.label}-label`}
            x={point.x}
            y={height - 8}
            textAnchor="middle"
            className="fill-outline text-[11px] font-medium"
          >
            {point.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

function TopPerformingCoursesCard({
  courses,
  coursesHref,
}: {
  courses: TopPerformingCourse[];
  coursesHref: string;
}) {
  return (
    <AdminCard className="flex h-full flex-col gap-4 p-4 sm:p-5">
      <h2 className="text-base font-semibold text-primary">
        Top Performing Courses
      </h2>
      <ul className="flex flex-1 flex-col gap-4">
        {courses.map((course) => {
          const percent = Math.round((course.enrollments / course.max) * 100);

          return (
            <li key={course.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate font-medium text-on-surface">
                  {course.title}
                </span>
                <span className="shrink-0 font-semibold text-on-surface">
                  {course.enrollments}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-container">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <Link
        href={coursesHref}
        className="inline-flex items-center justify-end gap-1 text-sm font-semibold text-primary hover:text-primary-container"
      >
        View All Courses
        <ChevronRightIcon className="size-4" />
      </Link>
    </AdminCard>
  );
}

function RevenueBreakdownCard({
  streams,
  segments,
}: {
  streams: RevenueStream[];
  segments: RevenueDonutSegment[];
}) {
  return (
    <AdminCard className="flex flex-col gap-6 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-primary">
          Revenue Breakdown
        </h2>
        <p className="text-sm text-on-surface-variant">
          Diversification of income streams across the platform.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,18rem)] lg:items-center">
        <div className="grid gap-3 sm:grid-cols-3">
          {streams.map((stream) => {
            const shareLabel = getRevenueShareLabel(stream.share, stream.tone);

            return (
              <div
                key={stream.id}
                className="flex flex-col gap-2 rounded-2xl border border-card-border bg-surface-container-low/40 p-4"
              >
                <p className="text-sm font-medium text-on-surface-variant">
                  {stream.label}
                </p>
                <p className="text-xl font-bold text-on-surface">{stream.amount}</p>
                <p className={cn("text-[10px] font-bold tracking-wider", shareLabel.className)}>
                  {shareLabel.text}
                </p>
              </div>
            );
          })}
        </div>

        <RevenueDonutChart segments={segments} />
      </div>
    </AdminCard>
  );
}

function RevenueDonutChart({ segments }: { segments: RevenueDonutSegment[] }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const arcs = useMemo(() => {
    const lengths = segments.map(
      (segment) => (segment.value / 100) * circumference,
    );

    return segments.map((segment, index) => ({
      ...segment,
      dashArray: `${lengths[index]} ${circumference - lengths[index]}`,
      dashOffset: -lengths
        .slice(0, index)
        .reduce((sum, length) => sum + length, 0),
    }));
  }, [segments, circumference]);

  return (
    <div className="mx-auto flex w-full max-w-[220px] flex-col items-center gap-3">
      <div className="relative flex size-44 items-center justify-center">
        <svg viewBox="0 0 140 140" className="size-full -rotate-90" aria-hidden>
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="var(--color-surface-container)"
            strokeWidth="16"
          />
          {arcs.map((segment) => (
            <circle
              key={segment.id}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth="16"
              strokeDasharray={segment.dashArray}
              strokeDashoffset={segment.dashOffset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="absolute flex flex-col items-center text-center">
          <span className="text-lg font-bold text-primary">100%</span>
          <span className="text-[10px] font-bold tracking-wider text-secondary">
            SUCCESS
          </span>
        </div>
      </div>
    </div>
  );
}

function AnomalousActivityLogsCard({ logs }: { logs: AnomalyLog[] }) {
  return (
    <div id="analytics-system-logs">
    <AdminCard className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-card-border px-4 py-4 sm:px-6">
        <h2 className="text-base font-semibold text-primary">
          Anomalous Activity Logs
        </h2>
        <span className="text-sm font-semibold text-on-surface-variant">
          {logs.length} event{logs.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-card-border bg-surface-container-low/50">
              <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                User Identifier
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                Event Type
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                Timestamp
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold tracking-wider text-outline uppercase sm:px-6">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => {
              const status = getAnomalyStatusStyles(log.status);

              return (
                <tr
                  key={log.id}
                  className="border-b border-card-border last:border-b-0"
                >
                  <td className="px-4 py-4 font-medium text-on-surface sm:px-6">
                    {log.user}
                  </td>
                  <td className="px-4 py-4 text-on-surface-variant sm:px-6">
                    {log.eventType}
                  </td>
                  <td className="px-4 py-4 text-on-surface-variant sm:px-6">
                    {log.timestamp}
                  </td>
                  <td className="px-4 py-4 sm:px-6">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider",
                        status.className,
                      )}
                    >
                      {status.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminCard>
    </div>
  );
}
