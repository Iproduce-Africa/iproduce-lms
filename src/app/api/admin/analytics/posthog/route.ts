import { NextResponse } from "next/server";
import {
  analyticsTimeRanges,
  type AnalyticsTimeRange,
} from "@/lib/admin/analytics-data";
import { fetchPostHogAnalytics } from "@/lib/admin/posthog-analytics";
import { createClient } from "@/lib/supabase/server";

function isRange(value: string | null): value is AnalyticsTimeRange {
  return analyticsTimeRanges.some((range) => range.value === value);
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { data: allowed, error: permissionError } = await supabase.rpc(
    "has_admin_permission",
    { perm: "analytics" },
  );
  if (permissionError || !allowed) {
    return NextResponse.json(
      { error: "Analytics permission required." },
      { status: 403 },
    );
  }

  const requestedRange = new URL(request.url).searchParams.get("range");
  const range = isRange(requestedRange) ? requestedRange : "30d";
  try {
    return NextResponse.json(await fetchPostHogAnalytics(range));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not load PostHog analytics.",
      },
      { status: 502 },
    );
  }
}
