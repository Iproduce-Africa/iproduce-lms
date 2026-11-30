"use client";

import { useEffect, useState } from "react";
import { AdminCard } from "@/components/admin/AdminCard";
import type { AnalyticsTimeRange } from "@/lib/admin/analytics-data";
import type { PostHogAnalyticsData } from "@/lib/admin/posthog-analytics";

export function PostHogAnalyticsTab({
  range,
}: {
  range: AnalyticsTimeRange;
}) {
  const [data, setData] = useState<PostHogAnalyticsData | null>(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/admin/analytics/posthog?range=${range}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Request failed.");
        setError("");
        setData(result);
      })
      .catch((reason) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError(
          reason instanceof Error ? reason.message : "Could not load analytics.",
        );
      });
    return () => controller.abort();
  }, [range, reloadKey]);

  if (error) {
    return (
      <AdminCard className="p-8 text-center">
        <p className="font-semibold text-error">Could not load PostHog data</p>
        <p className="mt-1 text-sm text-on-surface-variant">{error}</p>
        <button
          type="button"
          onClick={() => {
            setError("");
            setData(null);
            setReloadKey((value) => value + 1);
          }}
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary"
        >
          Retry
        </button>
      </AdminCard>
    );
  }

  if (!data) {
    return (
      <AdminCard className="p-10 text-center text-sm text-on-surface-variant">
        Loading PostHog analytics…
      </AdminCard>
    );
  }

  if (!data.configured) {
    return (
      <AdminCard className="p-8 text-center">
        <p className="font-semibold text-on-surface">
          PostHog reporting is not configured
        </p>
        <p className="mt-1 text-sm text-on-surface-variant">
          Add POSTHOG_PERSONAL_API_KEY and POSTHOG_PROJECT_ID to the server
          environment.
        </p>
      </AdminCard>
    );
  }

  const summary = [
    ["Unique visitors", data.summary.visitors.toLocaleString()],
    ["Sessions", data.summary.sessions.toLocaleString()],
    ["Page views", data.summary.pageviews.toLocaleString()],
    ["Clicks", data.summary.clicks.toLocaleString()],
    ["Conversions", data.summary.conversions.toLocaleString()],
    ["Conversion rate", `${data.summary.conversionRate.toFixed(1)}%`],
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        {summary.map(([label, value]) => (
          <AdminCard key={label} className="p-4">
            <p className="text-[10px] font-semibold tracking-wider text-outline uppercase">
              {label}
            </p>
            <p className="mt-2 text-2xl font-bold text-primary">{value}</p>
          </AdminCard>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <TrendCard data={data} />
        <FunnelCard data={data} />
        <RankedCard
          title="Top pages"
          rows={data.topPages.map((item) => [item.path, item.views])}
        />
        <RankedCard
          title="Top actions"
          rows={data.topActions.map((item) => [
            item.event.replaceAll("_", " "),
            item.count,
          ])}
        />
      </section>

      <AdminCard className="overflow-hidden p-0">
        <div className="border-b border-card-border px-5 py-4">
          <h2 className="font-semibold text-primary">Activity locations</h2>
          <p className="text-sm text-on-surface-variant">
            Aggregated city, region, and country derived by PostHog GeoIP.
          </p>
        </div>
        {data.locations.length === 0 ? (
          <p className="p-6 text-sm text-on-surface-variant">
            No consented location activity in this period.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-surface-container-low text-xs text-outline uppercase">
                <tr>
                  <th className="px-5 py-3">Country</th>
                  <th className="px-5 py-3">Region</th>
                  <th className="px-5 py-3">City</th>
                  <th className="px-5 py-3 text-right">Activities</th>
                </tr>
              </thead>
              <tbody>
                {data.locations.map((location, index) => (
                  <tr
                    key={`${location.country}-${location.region}-${location.city}-${index}`}
                    className="border-t border-card-border"
                  >
                    <td className="px-5 py-3 font-medium text-on-surface">
                      {location.country}
                    </td>
                    <td className="px-5 py-3 text-on-surface-variant">
                      {location.region}
                    </td>
                    <td className="px-5 py-3 text-on-surface-variant">
                      {location.city}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold">
                      {location.activities.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}

function TrendCard({ data }: { data: PostHogAnalyticsData }) {
  const max = Math.max(
    ...data.trend.map((point) => point.pageviews + point.clicks),
    1,
  );
  return (
    <AdminCard className="p-5">
      <h2 className="font-semibold text-primary">Activity trend</h2>
      <div className="mt-5 flex h-48 items-end gap-1">
        {data.trend.map((point) => (
          <div
            key={point.date}
            className="group relative flex min-w-0 flex-1 items-end gap-px"
            title={`${point.date}: ${point.pageviews} views, ${point.clicks} clicks`}
          >
            <span
              className="w-1/2 rounded-t bg-primary"
              style={{ height: `${Math.max(3, (point.pageviews / max) * 100)}%` }}
            />
            <span
              className="w-1/2 rounded-t bg-secondary"
              style={{ height: `${Math.max(3, (point.clicks / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-on-surface-variant">
        <span>Primary: page views</span>
        <span>Secondary: clicks</span>
      </div>
    </AdminCard>
  );
}

function FunnelCard({ data }: { data: PostHogAnalyticsData }) {
  const max = Math.max(...data.funnel.map((step) => step.count), 1);
  return (
    <AdminCard className="p-5">
      <h2 className="font-semibold text-primary">Conversion funnel</h2>
      <div className="mt-4 space-y-4">
        {data.funnel.map((step) => (
          <div key={step.step}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-on-surface-variant">{step.step}</span>
              <span className="font-semibold">{step.count}</span>
            </div>
            <div className="h-2 rounded-full bg-surface-container-high">
              <div
                className="h-full rounded-full bg-secondary"
                style={{ width: `${(step.count / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

function RankedCard({
  title,
  rows,
}: {
  title: string;
  rows: Array<[string, number]>;
}) {
  return (
    <AdminCard className="p-5">
      <h2 className="font-semibold text-primary">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-on-surface-variant">No activity yet.</p>
      ) : (
        <ol className="mt-4 space-y-3">
          {rows.map(([label, count], index) => (
            <li key={`${label}-${index}`} className="flex items-center gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-xs font-semibold">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-on-surface">
                {label}
              </span>
              <span className="text-sm font-semibold">{count}</span>
            </li>
          ))}
        </ol>
      )}
    </AdminCard>
  );
}
